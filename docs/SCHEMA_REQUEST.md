# Supabase schema request (needed before wiring data modules)

The CRM data modules were NOT connected because the real schema could not be inspected from the build environment.
Run each query in Supabase → SQL Editor and share the results (they contain structure only, no row data).

```sql
-- 1. Tables and columns
select table_name, column_name, data_type, is_nullable, column_default
from information_schema.columns where table_schema = 'public' order by table_name, ordinal_position;

-- 2. Keys and foreign keys
select tc.table_name, tc.constraint_type, kcu.column_name, ccu.table_name as references_table, ccu.column_name as references_column
from information_schema.table_constraints tc
join information_schema.key_column_usage kcu on tc.constraint_name = kcu.constraint_name and tc.table_schema = kcu.table_schema
left join information_schema.constraint_column_usage ccu on tc.constraint_name = ccu.constraint_name and tc.constraint_type = 'FOREIGN KEY'
where tc.table_schema = 'public' order by 1, 2;

-- 3. Row Level Security status and policies
select c.relname as table_name, c.relrowsecurity as rls_enabled from pg_class c join pg_namespace n on n.oid = c.relnamespace where n.nspname = 'public' and c.relkind = 'r';
select tablename, policyname, cmd, roles, qual, with_check from pg_policies where schemaname = 'public';

-- 4. Functions, views, triggers
select routine_name, routine_type from information_schema.routines where routine_schema = 'public';
select table_name from information_schema.views where table_schema = 'public';

-- 5. Storage buckets and storage policies
select id, name, public from storage.buckets;
select policyname, cmd, qual, with_check from pg_policies where schemaname = 'storage';
```

Also tell me: which table links `auth.users` to employees and where each employee's role is stored.

## Principles for the later wiring
- Roles must be enforced by RLS policies reading the role from the database (never from a client-supplied value or JWT claim the user can edit).
- Expiry/renewal windows should be computed in SQL (`current_date`) via views or RPCs, not in the browser.
- Provider secrets (WhatsApp, SMS, telephony) live in Edge Function secrets; webhooks write conversations server-side.
