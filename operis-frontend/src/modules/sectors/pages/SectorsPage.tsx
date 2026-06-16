import { useState, useMemo } from 'react'
import {
  Building2, Plus, Pencil, PowerOff, Power,
  Search, ChevronLeft, ChevronRight, RefreshCw, TriangleAlert,
} from 'lucide-react'
import { useSectorsAdmin, useDeactivateSector, useReactivateSector } from '@/modules/sectors/hooks/useSectors'
import { SectorDrawer } from '@/modules/sectors/components/SectorDrawer'
import { paginate, pageCount } from '@/modules/employees/utils/employee.utils'
import { cn } from '@/lib/utils'
import type { Sector } from '@/modules/employees/types/employee.types'

const PAGE_SIZE = 10

function SkeletonRow() {
  return (
    <tr className="animate-pulse border-b border-surface-variant">
      <td className="py-4 px-6"><div className="h-3.5 bg-surface-container-high rounded w-40" /></td>
      <td className="py-4 px-6"><div className="h-3.5 bg-surface-container-high rounded w-64" /></td>
      <td className="py-4 px-6"><div className="h-5 bg-surface-container-high rounded-full w-16" /></td>
      <td className="py-4 px-6" />
    </tr>
  )
}

export function SectorsPage() {
  const { data: sectors = [], isLoading, isError, refetch } = useSectorsAdmin()
  const deactivate = useDeactivateSector()
  const reactivate = useReactivateSector()

  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all')
  const [page, setPage] = useState(1)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [editTarget, setEditTarget] = useState<Sector | null>(null)
  const [confirmDeactivate, setConfirmDeactivate] = useState<Sector | null>(null)

  const filtered = useMemo(() => {
    const q = search.toLowerCase()
    return sectors.filter((s) => {
      if (q && !s.name.toLowerCase().includes(q) && !s.description?.toLowerCase().includes(q)) return false
      if (statusFilter === 'active' && !s.active) return false
      if (statusFilter === 'inactive' && s.active) return false
      return true
    })
  }, [sectors, search, statusFilter])

  const pages = pageCount(filtered.length, PAGE_SIZE)
  const currentPage = useMemo(() => paginate(filtered, page, PAGE_SIZE), [filtered, page])

  const counts = useMemo(() => ({
    total: sectors.length,
    active: sectors.filter((s) => s.active).length,
    inactive: sectors.filter((s) => !s.active).length,
  }), [sectors])

  const openCreate = () => { setEditTarget(null); setDrawerOpen(true) }
  const openEdit = (s: Sector) => { setEditTarget(s); setDrawerOpen(true) }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-headline-lg font-headline-lg text-on-surface">Gestão de Setores</h2>
          <p className="text-body-md font-body-md text-on-surface-variant mt-1">
            Gerencie os departamentos e áreas da organização.
          </p>
        </div>
        <button
          onClick={openCreate}
          className="flex items-center gap-2 bg-primary-container hover:bg-primary text-on-primary px-5 py-2.5 rounded-lg text-label-md font-label-md shadow-sm transition-colors shrink-0"
        >
          <Plus size={18} /> Novo Setor
        </button>
      </div>

      {/* Quick stats */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: 'Total', val: counts.total, cls: 'text-on-surface' },
          { label: 'Ativos', val: counts.active, cls: 'text-primary' },
          { label: 'Inativos', val: counts.inactive, cls: 'text-on-surface-variant' },
        ].map((c) => (
          <div key={c.label} className="bg-surface border border-surface-variant rounded-xl p-4 shadow-sm text-center">
            <p className="text-label-sm font-label-sm text-on-surface-variant">{c.label}</p>
            <p className={cn('text-headline-lg font-headline-lg leading-tight', c.cls)}>{c.val}</p>
          </div>
        ))}
      </div>

      {/* Error */}
      {isError && (
        <div className="flex items-center gap-3 bg-error-container text-on-error-container rounded-xl px-5 py-4">
          <TriangleAlert size={20} className="shrink-0" />
          <p className="flex-1 text-body-md font-body-md">Erro ao carregar setores.</p>
          <button onClick={() => refetch()} className="text-label-md font-label-md flex items-center gap-1.5 hover:underline">
            <RefreshCw size={14} /> Tentar novamente
          </button>
        </div>
      )}

      {/* Table card */}
      <div className="bg-surface rounded-xl shadow-sm border border-surface-variant flex flex-col">
        {/* Toolbar */}
        <div className="p-4 border-b border-surface-variant flex flex-col sm:flex-row gap-3 items-center justify-between">
          <div className="relative w-full sm:w-72">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant" />
            <input
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1) }}
              placeholder="Buscar setor..."
              className="w-full pl-9 pr-4 py-2 bg-surface-container-low border border-transparent rounded-lg text-body-md font-body-md text-on-surface placeholder:text-on-surface-variant/60 focus:outline-none focus:bg-surface focus:border-primary focus:ring-1 focus:ring-primary transition-all"
            />
          </div>
          <div className="flex items-center gap-2">
            {(['all', 'active', 'inactive'] as const).map((f) => (
              <button
                key={f}
                onClick={() => { setStatusFilter(f); setPage(1) }}
                className={cn(
                  'px-3 py-1.5 rounded-lg text-label-md font-label-md transition-colors',
                  statusFilter === f
                    ? 'bg-primary text-on-primary'
                    : 'border border-outline-variant text-on-surface-variant hover:bg-surface-container',
                )}
              >
                {{ all: 'Todos', active: 'Ativos', inactive: 'Inativos' }[f]}
              </button>
            ))}
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto flex-1">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-surface-container-low border-b border-surface-variant">
                <th className="py-4 px-6 text-label-md font-label-md text-on-surface-variant uppercase tracking-wider">Nome</th>
                <th className="py-4 px-6 text-label-md font-label-md text-on-surface-variant uppercase tracking-wider">Descrição</th>
                <th className="py-4 px-6 text-label-md font-label-md text-on-surface-variant uppercase tracking-wider">Status</th>
                <th className="py-4 px-6 text-label-md font-label-md text-on-surface-variant uppercase tracking-wider text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-variant">
              {isLoading && Array.from({ length: 5 }).map((_, i) => <SkeletonRow key={i} />)}

              {!isLoading && currentPage.length === 0 && (
                <tr>
                  <td colSpan={4} className="py-16 text-center text-on-surface-variant">
                    <Building2 size={40} className="mx-auto mb-3 opacity-30" />
                    <p className="text-body-md font-body-md">Nenhum setor encontrado.</p>
                  </td>
                </tr>
              )}

              {currentPage.map((s) => (
                <tr key={s.id} className={cn(
                  'hover:bg-[#F1F8E9] transition-colors group',
                  !s.active && 'opacity-70',
                )}>
                  <td className="py-4 px-6">
                    <div className="flex items-center gap-2.5">
                      <div className={cn(
                        'w-8 h-8 rounded-lg flex items-center justify-center shrink-0',
                        s.active ? 'bg-primary/10 text-primary' : 'bg-surface-variant text-outline',
                      )}>
                        <Building2 size={15} />
                      </div>
                      <span className="text-body-md font-body-md font-medium text-on-surface">{s.name}</span>
                    </div>
                  </td>
                  <td className="py-4 px-6 text-body-md font-body-md text-on-surface-variant max-w-sm truncate">
                    {s.description ?? <span className="text-outline text-label-sm italic">Sem descrição</span>}
                  </td>
                  <td className="py-4 px-6">
                    {s.active ? (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-label-sm font-label-sm bg-primary/10 text-primary">
                        <span className="w-1.5 h-1.5 rounded-full bg-primary" /> Ativo
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-label-sm font-label-sm bg-surface-variant text-on-surface-variant">
                        <span className="w-1.5 h-1.5 rounded-full bg-outline" /> Inativo
                      </span>
                    )}
                  </td>
                  <td className="py-4 px-6 text-right">
                    <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={() => openEdit(s)}
                        title="Editar"
                        className="p-1.5 text-on-surface-variant hover:text-primary hover:bg-surface-container rounded-lg transition-colors"
                      >
                        <Pencil size={18} />
                      </button>
                      {s.active ? (
                        <button
                          onClick={() => setConfirmDeactivate(s)}
                          title="Desativar"
                          className="p-1.5 text-on-surface-variant hover:text-error hover:bg-error/10 rounded-lg transition-colors"
                        >
                          <PowerOff size={18} />
                        </button>
                      ) : (
                        <button
                          onClick={() => reactivate.mutate(s.id)}
                          title="Reativar"
                          className="p-1.5 text-on-surface-variant hover:text-primary hover:bg-primary/10 rounded-lg transition-colors"
                        >
                          <Power size={18} />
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
          <div className="px-6 py-4 border-t border-surface-variant flex items-center justify-between">
            <span className="text-body-md font-body-md text-on-surface-variant">
              Mostrando {Math.min((page - 1) * PAGE_SIZE + 1, filtered.length)} a{' '}
              {Math.min(page * PAGE_SIZE, filtered.length)} de {filtered.length} registros
            </span>
            <div className="flex items-center gap-1">
              <button
                onClick={() => setPage(page - 1)} disabled={page === 1}
                className="w-8 h-8 flex items-center justify-center rounded-lg text-on-surface-variant hover:bg-surface-container disabled:opacity-40 transition-colors"
              >
                <ChevronLeft size={18} />
              </button>
              {Array.from({ length: Math.min(pages, 5) }, (_, i) => {
                const p = page <= 3 ? i + 1 : page - 2 + i
                if (p < 1 || p > pages) return null
                return (
                  <button
                    key={p}
                    onClick={() => setPage(p)}
                    className={cn(
                      'w-8 h-8 flex items-center justify-center rounded-lg text-label-md font-label-md transition-colors',
                      p === page ? 'bg-primary text-on-primary' : 'text-on-surface-variant hover:bg-surface-container',
                    )}
                  >
                    {p}
                  </button>
                )
              })}
              <button
                onClick={() => setPage(page + 1)} disabled={page === pages}
                className="w-8 h-8 flex items-center justify-center rounded-lg text-on-surface-variant hover:bg-surface-container disabled:opacity-40 transition-colors"
              >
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
                <PowerOff size={20} className="text-error" />
              </div>
              <h3 className="text-headline-md font-headline-md text-on-surface font-semibold">Desativar Setor</h3>
            </div>
            <p className="text-body-md font-body-md text-on-surface-variant">
              Deseja desativar o setor <strong className="text-on-surface">"{confirmDeactivate.name}"</strong>?
              Colaboradores vinculados não serão afetados.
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

      <SectorDrawer
        open={drawerOpen}
        onClose={() => { setDrawerOpen(false); setEditTarget(null) }}
        sector={editTarget}
      />
    </div>
  )
}
