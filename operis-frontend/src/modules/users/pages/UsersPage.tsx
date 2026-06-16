import { useState, useMemo } from 'react'
import {
  Users as UsersIcon, ShieldCheck, UserX, Plus, Pencil, Ban,
  RotateCcw, Search, ChevronLeft, ChevronRight, RefreshCw, TriangleAlert,
} from 'lucide-react'
import {
  useUsers, useDeactivateUser, useReactivateUser,
} from '@/modules/users/hooks/useUsers'
import { UserFormModal } from '@/modules/users/components/UserFormModal'
import { PROFILE_CONFIG, userInitials } from '@/modules/users/types/user.types'
import { paginate, pageCount } from '@/modules/employees/utils/employee.utils'
import { cn } from '@/lib/utils'
import type { UserItem, UserStatusFilter, ProfileFilter } from '@/modules/users/types/user.types'

const PAGE_SIZE = 10

const AVATAR_PALETTES = [
  'bg-primary-container text-on-primary-container',
  'bg-tertiary-container text-on-tertiary-container',
  'bg-secondary-container text-on-secondary-container',
  'bg-surface-variant text-on-surface',
] as const

function avatarColor(name: string) {
  const code = name.charCodeAt(0) + (name.charCodeAt(1) ?? 0)
  return AVATAR_PALETTES[code % AVATAR_PALETTES.length]
}

function SkeletonRow() {
  return (
    <tr className="animate-pulse border-b border-surface-variant">
      <td className="px-6 py-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-surface-container-high" />
          <div className="space-y-1.5">
            <div className="h-3.5 bg-surface-container-high rounded w-32" />
            <div className="h-3 bg-surface-container-high rounded w-40" />
          </div>
        </div>
      </td>
      <td className="px-6 py-4"><div className="h-5 bg-surface-container-high rounded-full w-24" /></td>
      <td className="px-6 py-4"><div className="h-5 bg-surface-container-high rounded-full w-16" /></td>
      <td className="px-6 py-4" />
    </tr>
  )
}

function StatCard({ label, value, icon, classes }: { label: string; value: number; icon: React.ReactNode; classes: string }) {
  return (
    <div className="bg-surface rounded-xl p-5 border border-surface-variant shadow-sm flex items-center gap-4">
      <div className={cn('w-12 h-12 rounded-lg flex items-center justify-center shrink-0', classes)}>{icon}</div>
      <div>
        <p className="text-label-sm font-label-sm text-on-surface-variant uppercase tracking-wider mb-1">{label}</p>
        <h3 className="text-headline-lg font-headline-lg text-on-surface leading-none">{value}</h3>
      </div>
    </div>
  )
}

export function UsersPage() {
  const { data: users = [], isLoading, isError, refetch } = useUsers()
  const deactivate = useDeactivateUser()
  const reactivate = useReactivateUser()

  const [search, setSearch] = useState('')
  const [profileFilter, setProfileFilter] = useState<ProfileFilter>('all')
  const [statusFilter, setStatusFilter] = useState<UserStatusFilter>('all')
  const [page, setPage] = useState(1)
  const [formOpen, setFormOpen] = useState(false)
  const [editTarget, setEditTarget] = useState<UserItem | null>(null)
  const [confirmDeactivate, setConfirmDeactivate] = useState<UserItem | null>(null)

  const filtered = useMemo(() => {
    const q = search.toLowerCase()
    return users.filter((u) => {
      if (q && !u.name.toLowerCase().includes(q) && !u.email.toLowerCase().includes(q)) return false
      if (profileFilter !== 'all' && u.profile !== profileFilter) return false
      if (statusFilter === 'active' && !u.active) return false
      if (statusFilter === 'inactive' && u.active) return false
      return true
    })
  }, [users, search, profileFilter, statusFilter])

  const pages = pageCount(filtered.length, PAGE_SIZE)
  const currentPage = useMemo(() => paginate(filtered, page, PAGE_SIZE), [filtered, page])

  const counts = useMemo(() => ({
    total: users.length,
    admins: users.filter((u) => u.profile === 'ADMINISTRATOR').length,
    inactive: users.filter((u) => !u.active).length,
  }), [users])

  const openCreate = () => { setEditTarget(null); setFormOpen(true) }
  const openEdit = (u: UserItem) => { setEditTarget(u); setFormOpen(true) }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-headline-lg font-headline-lg text-on-surface mb-1">Gestão de Usuários</h2>
          <p className="text-body-md font-body-md text-on-surface-variant">
            Gerencie o acesso, perfis e status dos operadores do sistema.
          </p>
        </div>
        <button
          onClick={openCreate}
          className="flex items-center gap-2 bg-primary text-on-primary px-5 py-2.5 rounded-lg text-label-md font-label-md hover:bg-surface-tint transition-colors shadow-sm shrink-0"
        >
          <Plus size={18} /> Novo Usuário
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard label="Total de Usuários" value={counts.total} icon={<UsersIcon size={22} />} classes="bg-primary/10 text-primary" />
        <StatCard label="Administradores" value={counts.admins} icon={<ShieldCheck size={22} />} classes="bg-tertiary/10 text-tertiary" />
        <StatCard label="Inativos" value={counts.inactive} icon={<UserX size={22} />} classes="bg-error/10 text-error" />
      </div>

      {/* Error */}
      {isError && (
        <div className="flex items-center gap-3 bg-error-container text-on-error-container rounded-xl px-5 py-4">
          <TriangleAlert size={20} className="shrink-0" />
          <p className="flex-1 text-body-md font-body-md">Erro ao carregar usuários.</p>
          <button onClick={() => refetch()} className="text-label-md font-label-md flex items-center gap-1.5 hover:underline">
            <RefreshCw size={14} /> Tentar novamente
          </button>
        </div>
      )}

      {/* Table card */}
      <div className="bg-surface rounded-xl border border-surface-variant shadow-sm overflow-hidden">
        {/* Toolbar */}
        <div className="p-5 border-b border-surface-variant flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="relative w-full sm:w-72">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant" />
            <input
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1) }}
              placeholder="Buscar por nome ou email..."
              className="w-full pl-9 pr-3 py-2 bg-surface border border-outline-variant rounded-lg text-body-md font-body-md focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary transition-all"
            />
          </div>
          <div className="flex items-center gap-2">
            <span className="text-label-sm font-label-sm text-on-surface-variant shrink-0">Filtrar:</span>
            <select
              value={profileFilter}
              onChange={(e) => { setProfileFilter(e.target.value as ProfileFilter); setPage(1) }}
              className="bg-surface border border-outline-variant rounded-lg text-body-md font-body-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-primary"
            >
              <option value="all">Todos os Perfis</option>
              <option value="ADMINISTRATOR">Administrador</option>
              <option value="MANAGER">Gerente</option>
              <option value="TECHNICIAN">Técnico</option>
            </select>
            <select
              value={statusFilter}
              onChange={(e) => { setStatusFilter(e.target.value as UserStatusFilter); setPage(1) }}
              className="bg-surface border border-outline-variant rounded-lg text-body-md font-body-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-primary"
            >
              <option value="all">Status</option>
              <option value="active">Ativo</option>
              <option value="inactive">Inativo</option>
            </select>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-surface-variant bg-surface-container-low/50">
                <th className="px-6 py-4 text-label-sm font-label-sm text-on-surface-variant uppercase tracking-wider">Nome &amp; Email</th>
                <th className="px-6 py-4 text-label-sm font-label-sm text-on-surface-variant uppercase tracking-wider">Perfil de Acesso</th>
                <th className="px-6 py-4 text-label-sm font-label-sm text-on-surface-variant uppercase tracking-wider">Status</th>
                <th className="px-6 py-4 text-label-sm font-label-sm text-on-surface-variant uppercase tracking-wider text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-variant">
              {isLoading && Array.from({ length: 5 }).map((_, i) => <SkeletonRow key={i} />)}

              {!isLoading && currentPage.length === 0 && (
                <tr>
                  <td colSpan={4} className="py-16 text-center text-on-surface-variant">
                    <UsersIcon size={40} className="mx-auto mb-3 opacity-30" />
                    <p className="text-body-md font-body-md">Nenhum usuário encontrado.</p>
                  </td>
                </tr>
              )}

              {currentPage.map((u) => (
                <tr key={u.id} className={cn('hover:bg-[#F1F8E9] transition-colors group', !u.active && 'opacity-70')}>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className={cn('w-9 h-9 rounded-full flex items-center justify-center font-bold text-label-md shrink-0', avatarColor(u.name))}>
                        {userInitials(u.name)}
                      </div>
                      <div>
                        <div className="text-body-md font-body-md font-medium text-on-surface">{u.name}</div>
                        <div className="text-label-sm font-label-sm text-on-surface-variant">{u.email}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className={cn('inline-flex items-center px-2.5 py-0.5 rounded-full text-label-sm font-label-sm font-semibold', PROFILE_CONFIG[u.profile].classes)}>
                      {PROFILE_CONFIG[u.profile].label}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    {u.active ? (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-label-sm font-label-sm font-medium bg-primary/10 text-primary border border-primary/20">
                        <span className="w-1.5 h-1.5 rounded-full bg-primary" /> Ativo
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-label-sm font-label-sm font-medium bg-surface-variant text-on-surface-variant border border-outline-variant">
                        <span className="w-1.5 h-1.5 rounded-full bg-on-surface-variant" /> Inativo
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-1 opacity-60 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={() => openEdit(u)}
                        title="Editar Usuário"
                        className="p-1.5 text-on-surface-variant hover:text-primary rounded-lg hover:bg-primary/10 transition-colors"
                      >
                        <Pencil size={18} />
                      </button>
                      {u.active ? (
                        <button
                          onClick={() => setConfirmDeactivate(u)}
                          title="Desativar Usuário"
                          className="p-1.5 text-on-surface-variant hover:text-error rounded-lg hover:bg-error/10 transition-colors"
                        >
                          <Ban size={18} />
                        </button>
                      ) : (
                        <button
                          onClick={() => reactivate.mutate(u.id)}
                          title="Reativar Usuário"
                          className="p-1.5 text-on-surface-variant hover:text-secondary rounded-lg hover:bg-secondary/10 transition-colors"
                        >
                          <RotateCcw size={18} />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {filtered.length > 0 && (
          <div className="p-4 border-t border-surface-variant flex items-center justify-between">
            <span className="text-label-sm font-label-sm text-on-surface-variant">
              Mostrando {Math.min((page - 1) * PAGE_SIZE + 1, filtered.length)}-{Math.min(page * PAGE_SIZE, filtered.length)} de {filtered.length} usuários
            </span>
            <div className="flex items-center gap-1">
              <button onClick={() => setPage(page - 1)} disabled={page === 1} className="w-8 h-8 flex items-center justify-center rounded text-on-surface-variant hover:bg-surface-variant disabled:opacity-40 transition-colors">
                <ChevronLeft size={18} />
              </button>
              {Array.from({ length: Math.min(pages, 5) }, (_, i) => {
                const p = page <= 3 ? i + 1 : page - 2 + i
                if (p < 1 || p > pages) return null
                return (
                  <button key={p} onClick={() => setPage(p)} className={cn(
                    'w-8 h-8 flex items-center justify-center rounded text-label-md font-label-md transition-colors',
                    p === page ? 'bg-primary text-on-primary' : 'text-on-surface-variant hover:bg-surface-variant',
                  )}>{p}</button>
                )
              })}
              <button onClick={() => setPage(page + 1)} disabled={page === pages} className="w-8 h-8 flex items-center justify-center rounded text-on-surface-variant hover:bg-surface-variant disabled:opacity-40 transition-colors">
                <ChevronRight size={18} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Confirm deactivate */}
      {confirmDeactivate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
          <div className="bg-surface rounded-2xl border border-surface-variant shadow-2xl p-6 max-w-sm w-full space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-error/10 flex items-center justify-center shrink-0">
                <Ban size={20} className="text-error" />
              </div>
              <h3 className="text-headline-md font-headline-md text-on-surface font-semibold">Desativar Usuário</h3>
            </div>
            <p className="text-body-md font-body-md text-on-surface-variant">
              Deseja desativar o acesso de <strong className="text-on-surface">{confirmDeactivate.name}</strong>?
              O usuário não conseguirá mais entrar no sistema até ser reativado.
            </p>
            <div className="flex justify-end gap-2">
              <button onClick={() => setConfirmDeactivate(null)} className="px-4 py-2 rounded-lg border border-outline-variant text-on-surface-variant text-label-md font-label-md hover:bg-surface-container transition-colors">
                Cancelar
              </button>
              <button
                onClick={() => { deactivate.mutate(confirmDeactivate.id); setConfirmDeactivate(null) }}
                className="px-4 py-2 rounded-lg bg-error text-on-error text-label-md font-label-md hover:opacity-90 transition-opacity"
              >
                Desativar
              </button>
            </div>
          </div>
        </div>
      )}

      <UserFormModal open={formOpen} onClose={() => { setFormOpen(false); setEditTarget(null) }} user={editTarget} />
    </div>
  )
}
