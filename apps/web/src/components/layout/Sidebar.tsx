import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard,
  FolderKanban,
  Clock,
  Users,
  Building2,
} from 'lucide-react'
import { cn } from '@/lib/utils'

const links = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/projects', label: 'Projetos', icon: FolderKanban },
  { to: '/timesheet', label: 'Timesheet', icon: Clock },
  { to: '/people', label: 'Pessoas', icon: Users },
  { to: '/clients', label: 'Clientes', icon: Building2 },
]

export function Sidebar() {
  return (
    <aside className="flex h-screen w-60 flex-col border-r border-black/10 bg-white">
      <div className="flex h-16 items-center gap-2 px-6">
        <div className="flex size-8 items-center justify-center rounded-md bg-black text-white font-bold">
          C
        </div>
        <span className="text-lg font-bold">Consult</span>
      </div>
      <nav className="flex flex-1 flex-col gap-1 p-3">
        {links.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            {...(end ? { end: true } : {})}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors',
                isActive ? 'bg-black text-white' : 'text-black/70 hover:bg-black/5',
              )
            }
          >
            <Icon className="size-4" />
            {label}
          </NavLink>
        ))}
      </nav>
    </aside>
  )
}