import { useState, useMemo } from 'react'
import {
  ShieldCheck, Plus, Pencil, ChevronLeft, ChevronRight,
  Ear, Eye, Wind, Hand, HardHat, Package,
  Search, TriangleAlert, RefreshCw, Filter,
} from 'lucide-react'
import { useEpis } from '@/modules/epis/hooks/useEpis'
import { EpiFormModal } from '@/modules/epis/components/EpiFormModal'
import { cn } from '@/lib/utils'
import { paginate, pageCount } from '@/modules/employees/utils/employee.utils'
import type { EpiItem, EpiFilter } from '@/modules/epis/types/epi.types'

// ─── Category filter config ────────────────────────────────────────────────────
const FILTER_CHIPS: { key: EpiFilter; label: string; icon: React.ReactNode; keywords: string[] }[] = [
  { key: 'all', label: 'Todos', icon: null, keywords: [] },
  { key: 'auditiva', label: 'Auditiva', icon: <Ear size={14} />, keywords: ['auditi', 'protetor auditivo', 'concha', 'plugue'] },
  { key: 'visual', label: 'Visual', icon: <Eye size={14} />, keywords: ['óculos', 'oculos', 'visual', 'visor', 'visão'] },
  { key: 'respiratoria', label: 'Respiratória', icon: <Wind size={14} />, keywords: ['respirat', 'respirador', 'mascara', 'máscara', 'pff', 'semifacial'] },
  { key: 'maos', label: 'Membros Sup.', icon: <Hand size={14} />, keywords: ['luva', 'manga', 'braço', 'membro', 'raspa', 'vaqueta', 'latex', 'látex'] },
  { key: 'cabeca', label: 'Cabeça', icon: <HardHat size={14} />, keywords: ['capacete', 'cabeça', 'cabeca', 'touca', 'balaclava'] },
  { key: 'inactive', label: 'Inativos', icon: null, keywords: [] },
]

const PAGE_SIZE = 10

function epiMatchesFilter(epi: EpiItem, filter: EpiFilter, search: string): boolean {
  if (filter === 'inactive') return !epi.active
  if (filter !== 'all') {
    const chip = FILTER_CHIPS.find((f) => f.key === filter)!
    const haystack = `${epi.name} ${epi.description ?? ''}`.toLowerCase()
    if (!chip.keywords.some((kw) => haystack.includes(kw))) return false
  }
  if (!epi.active) return false
  if (search) {
    const q = search.toLowerCase()
    const hay = `${epi.name} ${epi.description ?? ''} ${epi.caNumber ?? ''}`.toLowerCase()
    if (!hay.includes(q)) return false
  }
  return true
}

function EpiRowSkeleton() {
  return (
    <tr className="animate-pulse border-b border-outline-variant/50">
      <td className="py-3 px-5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded bg-surface-container-high shrink-0" />
          <div className="space-y-1.5">
            <div className="h-3.5 w-48 bg-surface-container-high rounded" />
            <div className="h-3 w-24 bg-surface-container rounded" />
          </div>
        </div>
      </td>
      <td className="py-3 px-5"><div className="h-3.5 w-16 bg-surface-container-high rounded" /></td>
      <td className="py-3 px-5"><div className="h-5 w-16 bg-surface-container rounded-full mx-auto" /></td>
      <td className="py-3 px-5" />
    </tr>
  )
}

export function EpisPage() {
  const { data: epis = [], isLoading, isError, refetch } = useEpis()
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState<EpiFilter>('all')
  const [page, setPage] = useState(1)
  const [modalOpen, setModalOpen] = useState(false)
  const [editTarget, setEditTarget] = useState<EpiItem | null>(null)

  const filtered = useMemo(
    () => epis.filter((e) => epiMatchesFilter(e, filter, search)),
    [epis, filter, search],
  )

  const pages = pageCount(filtered.length, PAGE_SIZE)
  const currentPage = paginate(filtered, page, PAGE_SIZE)

  const handleFilterChange = (f: EpiFilter) => {
    setFilter(f)
    setPage(1)
  }

  const handleSearchChange = (v: string) => {
    setSearch(v)
    setPage(1)
  }

  const openCreate = () => { setEditTarget(null); setModalOpen(true) }
  const openEdit = (epi: EpiItem) => { setEditTarget(epi); setModalOpen(true) }
  const closeModal = () => { setModalOpen(false); setEditTarget(null) }

  const activeCount = epis.filter((e) => e.active).length

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-headline-xl font-headline-xl text-on-surface">Catálogo de EPIs</h2>
          <p className="text-body-md font-body-md text-on-surface-variant mt-1">
            Gerencie equipamentos, certificados de aprovação e disponibilidade.
          </p>
        </div>
        <button
          onClick={openCreate}
          className="flex items-center justify-center gap-2 bg-primary hover:bg-surface-tint text-on-primary text-label-md font-label-md px-5 py-2.5 rounded-lg shadow-sm transition-colors"
        >
          <Plus size={18} /> Novo EPI
        </button>
      </div>

      {/* Stats row */}
      <div className="flex gap-4 flex-wrap">
        {[
          { label: 'Total de EPIs', value: epis.length, icon: <ShieldCheck size={16} className="text-primary" /> },
          { label: 'Ativos', value: activeCount, icon: <Package size={16} className="text-primary" /> },
          { label: 'Inativos', value: epis.length - activeCount, icon: <Filter size={16} className="text-on-surface-variant" /> },
        ].map((s) => (
          <div key={s.label} className="flex items-center gap-3 bg-surface border border-surface-variant rounded-xl px-4 py-3 shadow-sm">
            {s.icon}
            <div>
              <p className="text-label-sm font-label-sm text-on-surface-variant">{s.label}</p>
              <p className="text-headline-md font-headline-md text-on-surface leading-none">{s.value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Search + filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1 max-w-md">
          <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant" />
          <input
            value={search}
            onChange={(e) => handleSearchChange(e.target.value)}
            placeholder="Buscar por nome, descrição ou CA..."
            className="w-full h-10 pl-10 pr-4 rounded-full bg-surface-container-low border border-outline-variant text-body-md font-body-md text-on-surface placeholder:text-on-surface-variant/60 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all"
          />
        </div>
      </div>

      {/* Filter chips */}
      <div className="flex items-center gap-2 flex-wrap">
        <span className="text-label-sm font-label-sm text-on-surface-variant uppercase tracking-wider mr-1">Filtrar:</span>
        {FILTER_CHIPS.map((chip) => (
          <button
            key={chip.key}
            onClick={() => handleFilterChange(chip.key)}
            className={cn(
              'flex items-center gap-1.5 px-4 py-1.5 rounded-full text-label-md font-label-md transition-colors border',
              filter === chip.key
                ? 'bg-secondary-container text-on-secondary-container border-secondary-container shadow-sm'
                : 'bg-surface border-outline-variant text-on-surface-variant hover:bg-surface-container-low',
            )}
          >
            {chip.icon}
            {chip.label}
          </button>
        ))}
      </div>

      {/* Error state */}
      {isError && (
        <div className="flex items-center gap-3 bg-error-container text-on-error-container rounded-xl px-5 py-4 border border-error/20">
          <TriangleAlert size={20} className="shrink-0" />
          <p className="text-body-md font-body-md flex-1">Erro ao carregar EPIs.</p>
          <button onClick={() => refetch()} className="flex items-center gap-1.5 text-label-md font-label-md hover:underline">
            <RefreshCw size={14} /> Tentar novamente
          </button>
        </div>
      )}

      {/* Table */}
      <div className="bg-surface border border-outline-variant rounded-xl shadow-sm overflow-hidden flex flex-col">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-surface-container-low border-b border-outline-variant">
                <th className="py-3 px-5 text-label-md font-label-md text-on-surface-variant">Nome do EPI</th>
                <th className="py-3 px-5 text-label-md font-label-md text-on-surface-variant w-36">Nº CA</th>
                <th className="py-3 px-5 text-label-md font-label-md text-on-surface-variant w-28 text-center">Status</th>
                <th className="py-3 px-5 w-16 text-right" />
              </tr>
            </thead>
            <tbody className="text-body-md font-body-md text-on-surface divide-y divide-outline-variant/50">
              {isLoading && Array.from({ length: 6 }).map((_, i) => <EpiRowSkeleton key={i} />)}

              {!isLoading && currentPage.length === 0 && (
                <tr>
                  <td colSpan={4} className="py-16 text-center text-on-surface-variant">
                    <ShieldCheck size={40} className="mx-auto mb-3 opacity-30" />
                    <p className="text-body-md font-body-md">Nenhum EPI encontrado.</p>
                    {search && (
                      <button onClick={() => handleSearchChange('')} className="text-primary text-label-md font-label-md mt-2 hover:underline">
                        Limpar busca
                      </button>
                    )}
                  </td>
                </tr>
              )}

              {currentPage.map((epi) => (
                <tr key={epi.id} className="hover:bg-secondary-container/20 transition-colors group">
                  <td className="py-3 px-5">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded bg-surface-container-high border border-outline-variant flex items-center justify-center shrink-0 text-on-surface-variant">
                        <Package size={20} />
                      </div>
                      <div>
                        <p className="font-medium text-on-surface">{epi.name}</p>
                        {epi.description && (
                          <p className="text-label-sm font-label-sm text-on-surface-variant line-clamp-1">{epi.description}</p>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-5 font-medium text-on-surface-variant">
                    {epi.caNumber ?? <span className="text-outline">—</span>}
                  </td>
                  <td className="py-3 px-5 text-center">
                    {epi.active ? (
                      <span className="inline-flex items-center justify-center bg-primary/10 text-primary px-2.5 py-1 rounded-full text-label-sm font-label-sm font-semibold border border-primary/20">
                        Ativo
                      </span>
                    ) : (
                      <span className="inline-flex items-center justify-center bg-error-container/60 text-on-error-container px-2.5 py-1 rounded-full text-label-sm font-label-sm font-semibold border border-error/20">
                        Inativo
                      </span>
                    )}
                  </td>
                  <td className="py-3 px-5 text-right">
                    <button
                      onClick={() => openEdit(epi)}
                      title="Editar"
                      className="w-8 h-8 rounded inline-flex items-center justify-center text-on-surface-variant opacity-0 group-hover:opacity-100 hover:bg-surface-container transition-all"
                    >
                      <Pencil size={16} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {filtered.length > 0 && (
          <div className="bg-surface px-5 py-3 border-t border-outline-variant flex items-center justify-between">
            <span className="text-label-sm font-label-sm text-on-surface-variant">
              Mostrando {Math.min((page - 1) * PAGE_SIZE + 1, filtered.length)} a {Math.min(page * PAGE_SIZE, filtered.length)} de {filtered.length} registros
            </span>
            <div className="flex items-center gap-1">
              <button
                onClick={() => setPage(page - 1)}
                disabled={page === 1}
                className="w-8 h-8 rounded flex items-center justify-center text-on-surface-variant hover:bg-surface-container disabled:opacity-40 transition-colors"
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
                      'w-8 h-8 rounded flex items-center justify-center text-label-md font-label-md transition-colors',
                      p === page ? 'bg-primary/10 text-primary font-semibold' : 'hover:bg-surface-container text-on-surface-variant',
                    )}
                  >
                    {p}
                  </button>
                )
              })}
              <button
                onClick={() => setPage(page + 1)}
                disabled={page === pages}
                className="w-8 h-8 rounded flex items-center justify-center text-on-surface-variant hover:bg-surface-container disabled:opacity-40 transition-colors"
              >
                <ChevronRight size={18} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Modal */}
      <EpiFormModal open={modalOpen} onClose={closeModal} epi={editTarget} />
    </div>
  )
}
