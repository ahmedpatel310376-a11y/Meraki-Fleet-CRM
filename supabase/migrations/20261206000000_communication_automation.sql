-- PROPOSED migration: communication automation. Review before running. Creates NEW comm_* objects only;
-- it does not touch any existing table. Safe to re-run.

create table if not exists public.comm_templates (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  channel text not null check (channel in ('whatsapp','sms','call')),
  body text not null,                       -- editable from the CRM, uses {{variable}} placeholders
  language text not null default 'en',
  provider_template_name text,              -- WhatsApp: name of the Meta-APPROVED template used for business-initiated messages
  dlt_template_id text,                     -- SMS (India): DLT template id, for providers that need it
  variables text[] not null default '{}',   -- ordered placeholder names -> provider params {{1}}, {{2}}…
  is_active boolean not null default true,
  created_by uuid default auth.uid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.comm_rules (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  trigger_type text not null check (trigger_type in ('insurance_renewal','service_due','lead_followup','custom')),
  days_offset int not null default 0,       -- days BEFORE the due date (negative = after)
  channel text not null check (channel in ('whatsapp','sms','call')),
  template_id uuid not null references public.comm_templates(id) on delete restrict,
  send_hour int not null default 10 check (send_hour between 0 and 23),  -- India time (IST)
  enabled boolean not null default false,   -- OFF by default
  last_run_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.comm_messages (
  id uuid primary key default gen_random_uuid(),
  direction text not null check (direction in ('outbound','inbound')),
  channel text not null check (channel in ('whatsapp','sms','call')),
  recipient_phone text,
  customer_ref uuid,                        -- intentionally no FK: link to your customers table once the schema is confirmed
  template_id uuid references public.comm_templates(id) on delete set null,
  rule_id uuid references public.comm_rules(id) on delete set null,
  body text,
  status text not null default 'queued' check (status in ('queued','dry_run','sent','delivered','read','failed','received')),
  provider_message_id text,
  error text,
  dedupe_key text unique,
  created_at timestamptz not null default now(),
  sent_at timestamptz
);
create index if not exists comm_messages_created_idx on public.comm_messages (created_at desc);
create index if not exists comm_messages_provider_idx on public.comm_messages (provider_message_id);

create table if not exists public.comm_calls (
  id uuid primary key default gen_random_uuid(),
  direction text not null default 'outbound' check (direction in ('outbound','inbound')),
  phone text,
  customer_ref uuid,
  template_id uuid references public.comm_templates(id) on delete set null,
  status text not null default 'initiated',
  duration_seconds int,
  provider_call_id text unique,
  created_at timestamptz not null default now()
);

create table if not exists public.comm_settings (key text primary key, value jsonb not null, updated_at timestamptz not null default now());
insert into public.comm_settings (key, value) values ('global_enabled', 'false'::jsonb) on conflict (key) do nothing;

create or replace function public.comm_set_updated_at() returns trigger language plpgsql as $$ begin new.updated_at = now(); return new; end $$;
drop trigger if exists comm_templates_upd on public.comm_templates;
create trigger comm_templates_upd before update on public.comm_templates for each row execute function public.comm_set_updated_at();
drop trigger if exists comm_rules_upd on public.comm_rules;
create trigger comm_rules_upd before update on public.comm_rules for each row execute function public.comm_set_updated_at();

-- ===== ROLE LOOKUP: YOU MUST EDIT THIS ONE FUNCTION =====
-- It must return the role name ('Super Admin','Admin','Sales Executive','Marketing Executive','Service Executive')
-- of auth.uid() from YOUR employees table. Until edited it returns NULL, so every policy below DENIES access (safe default).
-- Example once your schema is confirmed:  select role from public.<your_employees_table> where <auth_user_id_column> = auth.uid()
create or replace function public.comm_user_role() returns text language sql stable security definer set search_path = public as $$
  select null::text
$$;
create or replace function public.comm_has_role(roles text[]) returns boolean language sql stable security definer set search_path = public as $$
  select coalesce(public.comm_user_role() = any(roles), false)
$$;
create or replace function public.comm_is_staff() returns boolean language sql stable security definer set search_path = public as $$
  select public.comm_has_role(array['Super Admin','Admin','Sales Executive','Marketing Executive','Service Executive'])
$$;

-- ===== ROW LEVEL SECURITY =====
alter table public.comm_templates enable row level security;
alter table public.comm_rules enable row level security;
alter table public.comm_messages enable row level security;
alter table public.comm_calls enable row level security;
alter table public.comm_settings enable row level security;

drop policy if exists comm_templates_read on public.comm_templates;
create policy comm_templates_read on public.comm_templates for select to authenticated using (public.comm_is_staff());
drop policy if exists comm_templates_write on public.comm_templates;
create policy comm_templates_write on public.comm_templates for all to authenticated
  using (public.comm_has_role(array['Super Admin','Admin','Marketing Executive'])) with check (public.comm_has_role(array['Super Admin','Admin','Marketing Executive']));

drop policy if exists comm_rules_read on public.comm_rules;
create policy comm_rules_read on public.comm_rules for select to authenticated using (public.comm_is_staff());
drop policy if exists comm_rules_write on public.comm_rules;
create policy comm_rules_write on public.comm_rules for all to authenticated
  using (public.comm_has_role(array['Super Admin','Admin'])) with check (public.comm_has_role(array['Super Admin','Admin']));

drop policy if exists comm_messages_read on public.comm_messages;
create policy comm_messages_read on public.comm_messages for select to authenticated using (public.comm_is_staff());
drop policy if exists comm_calls_read on public.comm_calls;
create policy comm_calls_read on public.comm_calls for select to authenticated using (public.comm_is_staff());
-- No insert/update/delete policies on messages & calls: only Edge Functions (service role) write them.

drop policy if exists comm_settings_read on public.comm_settings;
create policy comm_settings_read on public.comm_settings for select to authenticated using (public.comm_is_staff());
drop policy if exists comm_settings_write on public.comm_settings;
create policy comm_settings_write on public.comm_settings for all to authenticated
  using (public.comm_has_role(array['Super Admin','Admin'])) with check (public.comm_has_role(array['Super Admin','Admin']));

-- ===== RECIPIENT QUERY: YOU MUST IMPLEMENT THIS AFTER THE SCHEMA IS CONFIRMED =====
-- Called only by the process-automation Edge Function. Return who should be messaged today for a trigger.
--   customer_ref : customer uuid          phone : mobile number
--   vars         : jsonb of placeholder values, e.g. {"name":"Rohan","vehicle_reg":"MH 12 AB 4821","expiry_date":"15 Dec 2026"}
--   dedupe_key   : stable id of this event (e.g. policy id || expiry date) so nobody is messaged twice
-- Compute dates in SQL here (current_date + p_days). Only return customers who have not opted out.
create or replace function public.comm_get_recipients(p_trigger text, p_days int)
returns table (customer_ref uuid, phone text, vars jsonb, dedupe_key text)
language sql stable security definer set search_path = public as $$
  select null::uuid, null::text, null::jsonb, null::text where false   -- returns nothing until implemented
$$;
revoke all on function public.comm_get_recipients(text, int) from public, anon, authenticated;
grant execute on function public.comm_get_recipients(text, int) to service_role;
