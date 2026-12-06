import { MODULES } from '../../services/sampleData.js'
import { Badge } from '../ui/index.js'
const TONE = { Full: 'success', View: 'info', None: 'neutral' }
export default function PermissionMatrix({ roles, perms }) {
  return (
    <div className="overflow-x-auto"><table className="w-full text-left text-sm"><thead><tr className="border-b border-navy-600/70 text-xs uppercase text-slate-500"><th className="px-3 py-2 font-medium">Module</th>{roles.map((r) => <th key={r} className="px-3 py-2 font-medium">{r}</th>)}</tr></thead>
      <tbody>{MODULES.map((m) => <tr key={m} className="border-b border-navy-600/40 last:border-0"><td className="px-3 py-2 text-slate-200">{m}</td>{roles.map((r) => <td key={r} className="px-3 py-2"><Badge tone={TONE[perms[r][m]]}>{perms[r][m]}</Badge></td>)}</tr>)}</tbody></table></div>
  )
}
