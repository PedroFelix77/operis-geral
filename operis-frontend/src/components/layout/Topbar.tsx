import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '@/store/authStore'
import { LogOut, Bell, User } from 'lucide-react'

export function Topbar() {
    const navigate = useNavigate()
    const { user, clearAuth } = useAuthStore()

    function handleLogout() {
        clearAuth()
        navigate('/login')
    }

    const profileLabel: Record<string, string> = {
        ADMINISTRATOR: 'Administrador',
        MANAGER: 'Gestor',
        TECHNICIAN: 'Técnico',
    }

    return (
        <header className="fixed top-0 right-0 left-[260px] h-16 bg-surface-container-lowest border-b border-outline-variant flex items-center justify-between px-8 z-40 shadow-sm">

            <div className="relative">
                <input
                    type="text"
                    placeholder="Buscar no sistema..."
                    className="pl-4 pr-4 py-2 bg-surface-container-low border border-outline-variant rounded-full text-sm outline-none focus:border-primary focus:ring-1 focus:ring-primary w-64 transition-all"
                />
            </div>

            <div className="flex items-center gap-4">
                <button className="relative w-9 h-9 rounded-full flex items-center justify-center text-outline hover:bg-surface-container-low transition-colors">
                    <Bell size={18} />
                    <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-error rounded-full border-2 border-surface-container-lowest" />
                </button>

                <div className="h-6 w-px bg-outline-variant" />

                <div className="flex items-center gap-3">
                    <div className="text-right hidden md:block">
                        <p className="text-sm font-semibold text-on-surface">{user?.name ?? 'Usuário'}</p>
                        <p className="text-xs text-on-surface-variant">{profileLabel[user?.profile ?? ''] ?? user?.profile}</p>
                    </div>

                    <div className="w-9 h-9 rounded-full bg-primary flex items-center justify-center">
                        <User size={16} className="text-on-primary" />
                    </div>

                    <button
                        onClick={handleLogout}
                        className="w-9 h-9 rounded-full flex items-center justify-center text-outline hover:bg-surface-container-low hover:text-error transition-colors"
                        title="Sair"
                    >
                        <LogOut size={18} />
                    </button>
                </div>
            </div>
        </header>
    )
}
