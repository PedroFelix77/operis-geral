import { NavLink } from 'react-router-dom'
import { useAuthStore } from '@/store/authStore'
import { cn } from '@/lib/utils'
import {
    LayoutDashboard, Users, ShieldCheck, BookOpen,
    Stethoscope, TriangleAlert, Building2, Badge as BadgeIcon,
    ClipboardList, Settings, FileSearch
} from 'lucide-react'

interface NavItem {
    label: string
    to: string
    icon: React.ReactNode
    roles?: string[]
}

const navItems: NavItem[] = [
    { label: 'Dashboard', to: '/', icon: <LayoutDashboard size={20} /> },
    { label: 'Colaboradores', to: '/employees', icon: <Users size={20} /> },
    { label: 'EPIs', to: '/epis', icon: <ShieldCheck size={20} /> },
    { label: 'Treinamentos', to: '/trainings', icon: <BookOpen size={20} /> },
    { label: 'Exames', to: '/exams', icon: <Stethoscope size={20} /> },
    { label: 'Incidentes', to: '/incidents', icon: <TriangleAlert size={20} /> },
    { label: 'Setores', to: '/sectors', icon: <Building2 size={20} /> },
    { label: 'Cargos', to: '/positions', icon: <BadgeIcon size={20} /> },
    { label: 'Solicitações', to: '/epi-requests', icon: <ClipboardList size={20} /> },
    { label: 'Usuários', to: '/users', icon: <Settings size={20} />, roles: ['ADMINISTRATOR'] },
    { label: 'Auditoria', to: '/audit', icon: <FileSearch size={20} />, roles: ['ADMINISTRATOR'] },
]

export function Sidebar() {
    const user = useAuthStore((s) => s.user)

    const filtered = navItems.filter((item) =>
        !item.roles || (user && item.roles.includes(user.profile))
    )

    return (
        <nav className="fixed left-0 top-0 h-full w-[260px] bg-primary flex flex-col py-6 px-4 z-50">

            <div className="flex items-center gap-3 px-4 mb-8">
                <div className="w-10 h-10 rounded-lg bg-on-primary/10 flex items-center justify-center font-display font-bold text-on-primary text-lg">
                    O
                </div>
                <div>
                    <h1 className="text-on-primary font-display font-bold text-base">Sistema Operis</h1>
                    <p className="text-on-primary/60 text-xs">Segurança do Trabalho</p>
                </div>
            </div>

            <ul className="flex-1 space-y-1 overflow-y-auto">
                {filtered.map((item) => (
                    <li key={item.to}>
                        <NavLink
                            to={item.to}
                            end={item.to === '/'}
                            className={({ isActive }) =>
                                cn(
                                    'flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all duration-150',
                                    isActive
                                        ? 'bg-on-primary/15 text-on-primary border-l-4 border-secondary-container'
                                        : 'text-on-primary/70 hover:bg-on-primary/10 hover:text-on-primary'
                                )
                            }
                        >
                            {item.icon}
                            <span>{item.label}</span>
                        </NavLink>
                    </li>
                ))}
            </ul>
        </nav>
    )
}
