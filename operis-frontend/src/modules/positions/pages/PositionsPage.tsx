import { useState, useMemo } from 'react'
import {
  BadgeIcon, Plus, Pencil, Eye, ChevronLeft, ChevronRight,
  Search, TriangleAlert, RefreshCw,
} from 'lucide-react'
import { usePositions } from '@/modules/positions/hooks/usePositions'
import { PositionFormModal } from '@/modules/positions/components/PositionFormModal'
import { RISK_LEVEL_CONFIG } from '@/modules/positions/types/position.types'
import { paginate, pageCount } from '@/modules/employees/utils/employee.utils'
import { cn } from '@/lib/utils'
import type { PositionItem, RiskLevel } from '@/modules/positions/types/position.types'

const PAGE_SIZE = 10

type FilterStatus = 'all' | 'active' | 'inactive'

function SkeletonRow() {
  return (
    <tr className="animate-pulse border-b border-surface-variant">
      {[2, 1.5, 1, 0.8].map((w, i) => (
        <td key={i} className="py-4 px-6">
          <div className={`h-3.5 bg-surface-container-high rounded`} style={{ width: `${w * 80}px` }} />
        </td>
      ))}
      <td className="py-4 px-6" />
    </tr>
  )
}

const RISK_COUNTS_ORDER: RiskLevel[] = ['CRITICAL', 'HIGH', 'NORMAL']

export function PositionsPage() {
  const { data: positions = [], isLoading, isError, refetch } = usePositions()
  const [search, setSearch] = useState('')
  const [filterRisk, setFilterRisk] = useState<RiskLevel | 'all'>('all')
  const [filterStatus, setFilterStatus] = useState<FilterStatus>('all')
  const [page, setPage] = useState(1)
  const [modalOpen, setModalOpen] = useState(false)
  const [editTarget, setEditTarget] = useState<PositionItem | null>(null)

  const filtered = useMemo(() => {
    return positions.filter((p) => {
      if (filterStatus === 'active' && !p.active) return false
      if (filterStatus === 'inactive' && p.active) return false
      if (filterRisk !== 'all' && p.riskLevel !== filterRisk) return false
      if (search) {
        const q = search.toLowerCase()
        const hay = `${p.positionName} ${p.description ?? ''}`.toLowerCase()
        if (!hay.includes(q)) return false
      }
      return true
    })
  }, [positions, filterRisk, filterStatus, search])

  const pages = pageCount(filtered.length, PAGE_SIZE)
  const currentPage = useMemo(() => paginate(filtered, page, PAGE_SIZE), [filtered, page])

  const riskCounts = useMemo(
    () =>
      Object.fromEntries(
        RISK_COUNTS_ORDER.map((r) => [r, positions.filter((p) => p.active && p.riskLevel === r).length]),
      ) as Record<RiskLevel, number>,
    [positions],
  )

  const openCreate = () => { setEditTarget(null); setModalOpen(true) }
  const openEdit = (p: PositionItem) => { setEditTarget(p); setModalOpen(true) }
  const closeModal = () => { setModalOpen(false); setEditTarget(null) }

  const handleSearch = (v: string) => { setSearch(v); setPage(1) }
  const handleRisk = (r: RiskLevel | 'all') => { setFilterRisk(r); setPage(1) }
  const handleStatus = (s: FilterStatus) => { setFilterStatus(s); setPage(1) }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-headline-xl font-headline-xl text-on-surface">Cargos e Funções</h2>
          <p className="text-body-lg font-body-lg text-on-surface-variant mt-1">
            Gerencie a estrutura de cargos e níveis de exposição a riscos.
          </p>
        </div>
        <button
          onClick={openCreate}
          className="flex items-center gap-2 bg-primary text-on-primary hover:bg-surface-tint px-5 py-2.5 rounded-lg text-label-md font-label-md shadow-sm transition-colors"
        >
          <Plus size={18} /> Novo Cargo
        </button>
      </div>

      {/* Risk summary cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div
          onClick={() => handleRisk('all')}
          className={cn(
            'bg-surface border rounded-xl p-4 cursor-pointer transition-all hover:shadow-md',
            filterRisk === 'all' ? 'border-primary ring-1 ring-primary' : 'border-surface-variant',
          )}
        >
          <p className="text-label-sm font-label-sm text-on-surface-variant mb-1">Total ativo</p>
          <p className="text-headline-lg font-headline-lg text-on-surface">{positions.filter((p) => p.active).length}</p>
        </div>
        {RISK_COUNTS_ORDER.map((r) => {
          const cfg = RISK_LEVEL_CONFIG[r]
          return (
            <div
              key={r}
              onClick={() => handleRisk(filterRisk === r ? 'all' : r)}
              className={cn(
                'bg-surface border rounded-xl p-4 cursor-pointer transition-all hover:shadow-md',
                filterRisk === r ? 'border-primary ring-1 ring-primary' : 'border-surface-variant',
              )}
            >
              <div className="flex items-center gap-1.5 mb-1">
                <span className={`w-2 h-2 rounded-full ${cfg.dot}`} />
                <p className="text-label-sm font-label-sm text-on-surface-variant">{cfg.label}</p>
              </div>
              <p className="text-headline-lg font-headline-lg text-on-surface">{riskCounts[r]}</p>
            </div>
          )
        })}
      </div>

      {/* Error */}
      {isError && (
        <div className="flex items-center gap-3 bg-error-container text-on-error-container rounded-xl px-5 py-4">
          <TriangleAlert size={20} className="shrink-0" />
          <p className="flex-1 text-body-md font-body-md">Erro ao carregar cargos.</p>
          <button onClick={() => refetch()} className="text-label-md font-label-md flex items-center gap-1.5 hover:underline">
            <RefreshCw size={14} /> Tentar novamente
          </button>
        </div>
      )}

      {/* Filter + Search bar */}
      <div className="bg-surface rounded-t-xl border-x border-t border-surface-variant p-4 flex flex-wrap gap-3 items-center shadow-sm">
        {/* Search */}
        <div className="relative w-72">
          <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant" />
          <input
            value={search}
            onChange={(e) => handleSearch(e.target.value)}
            placeholder="Filtrar cargos..."
            className="w-full h-9 pl-10 pr-4 rounded-lg border border-surface-variant text-body-md font-body-md focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all"
          />
        </div>

        {/* Status toggle */}
        <div className="flex rounded-lg border border-surface-variant overflow-hidden">
          {([['all', 'Todos'], ['active', 'Ativos'], ['inactive', 'Inativos']] as const).map(([val, lbl]) => (
            <button
              key={val}
              onClick={() => handleStatus(val)}
              className={cn(
                'px-3 py-1.5 text-label-md font-label-md transition-colors',
                filterStatus === val
                  ? 'bg-primary text-on-primary'
                  : 'text-on-surface-variant hover:bg-surface-container-low',
              )}
            >
              {lbl}
            </button>
          ))}
        </div>

        <div className="ml-auto text-label-sm font-label-sm text-on-surface-variant">
          {filtered.length} cargo{filtered.length !== 1 ? 's' : ''} encontrado{filtered.length !== 1 ? 's' : ''}
        </div>
      </div>

      {/* Table */}
      <div className="bg-surface rounded-b-xl border border-surface-variant overflow-hidden shadow-sm -mt-6">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-surface-container-low border-b border-surface-variant text-label-md font-label-md text-on-surface-variant uppercase tracking-wider">
              <th className="py-3 px-6 font-semibold w-2/5">Nome do Cargo</th>
              <th className="py-3 px-6 font-semibold">Descrição / Área</th>
              <th className="py-3 px-6 font-semibold w-36">Nível de Risco</th>
              <th className="py-3 px-6 font-semibold w-28">Status</th>
              <th className="py-3 px-6 text-right w-24">Ações</th>
            </tr>
          </thead>
          <tbody className="text-body-md font-body-md text-on-surface divide-y divide-surface-variant">
            {isLoading && Array.from({ length: 6 }).map((_, i) => <SkeletonRow key={i} />)}

            {!isLoading && currentPage.length === 0 && (
              <tr>
                <td colSpan={5} className="py-16 text-center text-on-surface-variant">
                  <BadgeIcon size={40} className="mx-auto mb-3 opacity-30" />
                  <p>Nenhum cargo encontrado.</p>
                  {search && (
                    <button onClick={() => handleSearch('')} className="text-primary text-label-md font-label-md mt-2 hover:underline">
                      Limpar busca
                    </button>
                  )}
                </td>
              </tr>
            )}

            {currentPage.map((pos) => {
              const rCfg = RISK_LEVEL_CONFIG[pos.riskLevel]
              return (
                <tr key={pos.id} className="hover:bg-[#F1F8E9] transition-colors group cursor-default">
                  <td className="py-4 px-6">
                    <p className="font-medium text-primary">{pos.positionName}</p>
                    {/* description doubling as department info */}
                    {pos.description && (
                      <p className="text-label-sm font-label-sm text-on-surface-variant mt-0.5 line-clamp-1">
                        {pos.description}
                      </p>
                    )}
                  </td>
                  <td className="py-4 px-6 text-on-surface-variant">
                    {pos.description ? (
                      <span className="line-clamp-2">{pos.description}</span>
                    ) : (
                      <span className="text-outline">—</span>
                    )}
                  </td>
                  <td className="py-4 px-6">
                    <span className={cn('inline-flex items-center px-2 py-0.5 rounded text-label-sm font-label-sm', rCfg.classes)}>
                      <span className={cn('w-1.5 h-1.5 rounded-full mr-1.5', rCfg.dot)} />
                      {rCfg.label}
                    </span>
                  </td>
                  <td className="py-4 px-6">
                    {pos.active ? (
                      <span className="inline-flex items-center px-2 py-0.5 rounded text-label-sm font-label-sm bg-surface-container-high text-on-surface">
                        Ativo
                      </span>
                    ) : (
                      <span className="inline-flex items-center px-2 py-0.5 rounded text-label-sm font-label-sm bg-surface-variant text-on-surface-variant">
                        Inativo
                      </span>
                    )}
                  </td>
                  <td className="py-4 px-6 text-right">
                    <div className="flex justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={() => openEdit(pos)}
                        title="Editar"
                        className="p-1.5 text-on-surface-variant hover:text-tertiary hover:bg-surface-container rounded transition-colors"
                      >
                        <Pencil size={18} />
                      </button>
                      <button
                        title="Visualizar"
                        className="p-1.5 text-on-surface-variant hover:text-primary hover:bg-surface-container rounded transition-colors"
                      >
                        <Eye size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>

        {/* Pagination */}
        {filtered.length > 0 && (
          <div className="bg-surface-container-low px-6 py-3 border-t border-surface-variant flex items-center justify-between">
            <p className="text-label-sm font-label-sm text-on-surface-variant">
              Mostrando {Math.min((page - 1) * PAGE_SIZE + 1, filtered.length)} a {Math.min(page * PAGE_SIZE, filtered.length)} de {filtered.length} registros
            </p>
            <div className="flex items-center gap-1">
              <button
                onClick={() => setPage(page - 1)}
                disabled={page === 1}
                className="p-1 rounded text-on-surface-variant hover:bg-surface-variant disabled:opacity-40 transition-colors"
              >
                <ChevronLeft size={20} />
              </button>
              {Array.from({ length: Math.min(pages, 5) }, (_, i) => {
                const p = page <= 3 ? i + 1 : page - 2 + i
                if (p < 1 || p > pages) return null
                return (
                  <button
                    key={p}
                    onClick={() => setPage(p)}
                    className={cn(
                      'w-7 h-7 rounded text-label-sm font-label-sm flex items-center justify-center transition-colors',
                      p === page ? 'bg-primary text-on-primary' : 'text-on-surface-variant hover:bg-surface-variant',
                    )}
                  >
                    {p}
                  </button>
                )
              })}
              <button
                onClick={() => setPage(page + 1)}
                disabled={page === pages}
                className="p-1 rounded text-on-surface-variant hover:bg-surface-variant disabled:opacity-40 transition-colors"
              >
                <ChevronRight size={20} />
              </button>
            </div>
          </div>
        )}
      </div>

      <PositionFormModal open={modalOpen} onClose={closeModal} position={editTarget} />
    </div>
  )
}
