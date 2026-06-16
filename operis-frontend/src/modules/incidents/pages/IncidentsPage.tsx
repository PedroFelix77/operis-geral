import { useState, useMemo } from 'react'
import { useQueries } from '@tanstack/react-query'
import {
  AlertTriangle, Plus, Eye, Pencil, ChevronLeft, ChevronRight,
  Clock, CheckCircle2, CircleSlash, TriangleAlert, RefreshCw, Filter, X,
} from 'lucide-react'
import { useIncidents } from '@/modules/incidents/hooks/useIncidents'
import { IncidentFormModal } from '@/modules/incidents/components/IncidentFormModal'
import {
  CLASSIFICATION_CONFIG,
  deriveStatus,
  incidentRef,
} from '@/modules/incidents/types/incident.types'
import { fetchSectors, employeeKeys } from '@/modules/employees/services/employeeService'
import { paginate, pageCount } from '@/modules/employees/utils/employee.utils'
import { cn } from '@/lib/utils'
import type { IncidentItem, IncidentClassification } from '@/modules/incidents/types/incident.types'
import type { Sector } from '@/modules/employees/types/employee.types'

const PAGE_SIZE = 10

const CLASSIFICATION_OPTIONS: { value: IncidentClassification; label: string }[] = [
  { value: 'NEAR_MISS', label: 'Near Miss (Quase Acidente)' },
  { value: 'ACCIDENT_WITHOUT_LEAVE', label: 'Acidente sem Afastamento' },
  { value: 'ACCIDENT_WITH_LEAVE', label: 'Acidente com Afastamento' },
  { value: 'FATAL', label: 'Fatal' },
]

const STATUS_ICON = {
  EM_ANALISE: <Clock size={15} />,
  CONCLUIDO: <CheckCircle2 size={15} />,
  INATIVO: <CircleSlash size={15} />,
}

function SkeletonRow() {
  return (
    <tr className="animate-pulse border-b border-surface-variant">
      {[2.5, 1.5, 1.2, 0.8, 0.8].map((w, i) => (
        <td key={i} className="px-6 py-4">
          <div className="h-3.5 bg-surface-container-high rounded" style={{ width: `${w * 80}px` }} />
        </td>
      ))}
      <td className="px-6 py-4" />
    </tr>
  )
}

function SummaryCard({
  label, value, classes, onClick, active,
}: { label: string; value: number; classes: string; onClick: () => void; active: boolean }) {
  return (
    <button
      onClick={onClick}
      className={cn(
        'bg-surface border rounded-xl p-4 text-left transition-all hover:shadow-md w-full',
        active ? 'border-primary ring-1 ring-primary' : 'border-surface-variant',
      )}
    >
      <p className="text-label-sm font-label-sm text-on-surface-variant mb-1">{label}</p>
      <p className={cn('text-headline-lg font-headline-lg', classes)}>{value}</p>
    </button>
  )
}

export function IncidentsPage() {
  const { data: incidents = [], isLoading, isError, refetch } = useIncidents()
  const [sectorsQ] = useQueries({
    queries: [{ queryKey: employeeKeys.sectors(), queryFn: fetchSectors, staleTime: 5 * 60 * 1000 }],
  })
  const sectors: Sector[] = sectorsQ.data ?? []

  const [filterClass, setFilterClass] = useState<IncidentClassification | ''>('')
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')
  const [filterStatus, setFilterStatus] = useState<'EM_ANALISE' | 'CONCLUIDO' | ''>('')
  const [page, setPage] = useState(1)
  const [modalOpen, setModalOpen] = useState(false)
  const [editTarget, setEditTarget] = useState<IncidentItem | null>(null)

  const sectorMap = useMemo(() => new Map(sectors.map((s) => [s.id, s.name])), [sectors])

  const activeIncidents = useMemo(() => incidents.filter((i) => i.active), [incidents])

  const filtered = useMemo(() => {
    return activeIncidents.filter((inc) => {
      if (filterClass && inc.classification !== filterClass) return false
      if (filterStatus && deriveStatus(inc) !== filterStatus) return false
      if (dateFrom) {
        if (inc.occurrenceDate < dateFrom) return false
      }
      if (dateTo) {
        if (inc.occurrenceDate > dateTo) return false
      }
      return true
    })
  }, [activeIncidents, filterClass, filterStatus, dateFrom, dateTo])

  const pages = pageCount(filtered.length, PAGE_SIZE)
  const currentPage = useMemo(() => paginate(filtered, page, PAGE_SIZE), [filtered, page])

  const hasFilters = !!(filterClass || filterStatus || dateFrom || dateTo)
  const clearFilters = () => {
    setFilterClass('')
    setFilterStatus('')
    setDateFrom('')
    setDateTo('')
    setPage(1)
  }

  const openCreate = () => { setEditTarget(null); setModalOpen(true) }
  const openEdit = (inc: IncidentItem) => { setEditTarget(inc); setModalOpen(true) }

  // Summary counts
  const counts = useMemo(
    () => ({
      total: activeIncidents.length,
      nearMiss: activeIncidents.filter((i) => i.classification === 'NEAR_MISS').length,
      withLeave: activeIncidents.filter((i) => i.classification === 'ACCIDENT_WITH_LEAVE').length,
      fatal: activeIncidents.filter((i) => i.classification === 'FATAL').length,
      inAnalysis: activeIncidents.filter((i) => deriveStatus(i) === 'EM_ANALISE').length,
    }),
    [activeIncidents],
  )

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-headline-lg font-headline-lg text-on-surface">Registro de Incidentes</h2>
          <p className="text-body-md font-body-md text-on-surface-variant mt-1">
            Gerenciamento e acompanhamento de ocorrências.
          </p>
        </div>
        <button
          onClick={openCreate}
          className="flex items-center gap-2 bg-primary text-on-primary hover:bg-surface-tint px-5 py-2.5 rounded-lg text-label-md font-label-md shadow-sm transition-colors shrink-0"
        >
          <Plus size={18} /> Registrar Novo Incidente
        </button>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        <SummaryCard
          label="Total" value={counts.total}
          classes="text-on-surface"
          onClick={() => { setFilterClass(''); setFilterStatus(''); setPage(1) }}
          active={!filterClass && !filterStatus}
        />
        <SummaryCard
          label="Near Miss" value={counts.nearMiss}
          classes="text-on-surface-variant"
          onClick={() => { setFilterClass(filterClass === 'NEAR_MISS' ? '' : 'NEAR_MISS'); setPage(1) }}
          active={filterClass === 'NEAR_MISS'}
        />
        <SummaryCard
          label="c/ Afastamento" value={counts.withLeave}
          classes="text-[#E65100]"
          onClick={() => { setFilterClass(filterClass === 'ACCIDENT_WITH_LEAVE' ? '' : 'ACCIDENT_WITH_LEAVE'); setPage(1) }}
          active={filterClass === 'ACCIDENT_WITH_LEAVE'}
        />
        <SummaryCard
          label="Fatal" value={counts.fatal}
          classes="text-error"
          onClick={() => { setFilterClass(filterClass === 'FATAL' ? '' : 'FATAL'); setPage(1) }}
          active={filterClass === 'FATAL'}
        />
        <SummaryCard
          label="Em Análise" value={counts.inAnalysis}
          classes="text-tertiary"
          onClick={() => { setFilterStatus(filterStatus === 'EM_ANALISE' ? '' : 'EM_ANALISE'); setPage(1) }}
          active={filterStatus === 'EM_ANALISE'}
        />
      </div>

      {/* Filters panel */}
      <div className="bg-surface rounded-xl border border-surface-variant p-5 shadow-sm">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {/* Classification */}
          <div>
            <label className="block text-label-sm font-label-sm text-on-surface-variant mb-2">Classificação</label>
            <select
              value={filterClass}
              onChange={(e) => { setFilterClass(e.target.value as IncidentClassification | ''); setPage(1) }}
              className="w-full h-10 px-3 rounded-lg border border-outline-variant text-body-md font-body-md text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary bg-surface"
            >
              <option value="">Todas as Classificações</option>
              {CLASSIFICATION_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
            </select>
          </div>

          {/* Date range */}
          <div>
            <label className="block text-label-sm font-label-sm text-on-surface-variant mb-2">Período de Ocorrência</label>
            <div className="flex gap-2 items-center">
              <input
                type="date"
                value={dateFrom}
                onChange={(e) => { setDateFrom(e.target.value); setPage(1) }}
                className="flex-1 h-10 px-3 rounded-lg border border-outline-variant text-body-md font-body-md text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary bg-surface"
              />
              <span className="text-on-surface-variant text-label-sm shrink-0">até</span>
              <input
                type="date"
                value={dateTo}
                onChange={(e) => { setDateTo(e.target.value); setPage(1) }}
                className="flex-1 h-10 px-3 rounded-lg border border-outline-variant text-body-md font-body-md text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary bg-surface"
              />
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-end justify-end gap-2">
            {hasFilters && (
              <button
                onClick={clearFilters}
                className="flex items-center gap-2 border border-outline-variant text-on-surface-variant px-4 py-2 rounded-lg text-label-md font-label-md hover:bg-surface-container transition-colors"
              >
                <X size={16} /> Limpar Filtros
              </button>
            )}
            <div className="text-label-sm font-label-sm text-on-surface-variant self-center">
              {filtered.length} resultado{filtered.length !== 1 ? 's' : ''}
            </div>
          </div>
        </div>
      </div>

      {/* Error */}
      {isError && (
        <div className="flex items-center gap-3 bg-error-container text-on-error-container rounded-xl px-5 py-4">
          <TriangleAlert size={20} className="shrink-0" />
          <p className="flex-1 text-body-md font-body-md">Erro ao carregar incidentes.</p>
          <button onClick={() => refetch()} className="text-label-md font-label-md flex items-center gap-1.5 hover:underline">
            <RefreshCw size={14} /> Tentar novamente
          </button>
        </div>
      )}

      {/* Table */}
      <div className="bg-surface rounded-xl border border-surface-variant overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-surface-container-lowest border-b border-surface-variant">
                <th className="px-6 py-4 text-label-sm font-label-sm text-on-surface-variant uppercase tracking-wider">Título do Incidente</th>
                <th className="px-6 py-4 text-label-sm font-label-sm text-on-surface-variant uppercase tracking-wider">Setor</th>
                <th className="px-6 py-4 text-label-sm font-label-sm text-on-surface-variant uppercase tracking-wider">Classificação</th>
                <th className="px-6 py-4 text-label-sm font-label-sm text-on-surface-variant uppercase tracking-wider">Data</th>
                <th className="px-6 py-4 text-label-sm font-label-sm text-on-surface-variant uppercase tracking-wider">Status</th>
                <th className="px-6 py-4 text-right text-label-sm font-label-sm text-on-surface-variant uppercase tracking-wider">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-variant">
              {isLoading && Array.from({ length: 5 }).map((_, i) => <SkeletonRow key={i} />)}

              {!isLoading && currentPage.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-16 text-center text-on-surface-variant">
                    <AlertTriangle size={40} className="mx-auto mb-3 opacity-30" />
                    <p className="text-body-md font-body-md">Nenhum incidente encontrado.</p>
                    {hasFilters && (
                      <button onClick={clearFilters} className="text-primary text-label-md font-label-md mt-2 hover:underline flex items-center gap-1 mx-auto">
                        <Filter size={14} /> Limpar filtros
                      </button>
                    )}
                  </td>
                </tr>
              )}

              {currentPage.map((inc) => {
                const clsCfg = CLASSIFICATION_CONFIG[inc.classification]
                const status = deriveStatus(inc)
                const statusCfg = {
                  EM_ANALISE: { label: 'Em Análise', classes: 'text-tertiary' },
                  CONCLUIDO: { label: 'Concluído', classes: 'text-primary' },
                  INATIVO: { label: 'Inativo', classes: 'text-on-surface-variant' },
                }[status]
                const sectorName = sectorMap.get(inc.sectorId) ?? '—'

                return (
                  <tr key={inc.id} className="hover:bg-[#F1F8E9] transition-colors group cursor-pointer">
                    <td className="px-6 py-4">
                      <p className="text-body-md font-body-md font-medium text-on-surface">{inc.title}</p>
                      <p className="text-label-sm font-label-sm text-on-surface-variant mt-0.5">{incidentRef(inc)}</p>
                    </td>
                    <td className="px-6 py-4 text-body-md font-body-md text-on-surface-variant">{sectorName}</td>
                    <td className="px-6 py-4">
                      <span className={cn(
                        'inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold',
                        clsCfg.classes,
                      )}>
                        <span className={cn('w-1.5 h-1.5 rounded-full shrink-0', clsCfg.dot)} />
                        {clsCfg.label}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-body-md font-body-md text-on-surface-variant">
                      {inc.occurrenceDate
                        ? new Date(inc.occurrenceDate + 'T00:00:00').toLocaleDateString('pt-BR')
                        : '—'}
                    </td>
                    <td className="px-6 py-4">
                      <div className={cn('flex items-center gap-1.5', statusCfg.classes)}>
                        {STATUS_ICON[status]}
                        <span className="text-label-sm font-label-sm font-medium">{statusCfg.label}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                          title="Visualizar"
                          className="p-1.5 text-on-surface-variant hover:text-primary hover:bg-surface-container rounded transition-colors"
                        >
                          <Eye size={18} />
                        </button>
                        <button
                          onClick={() => openEdit(inc)}
                          title="Editar"
                          className="p-1.5 text-on-surface-variant hover:text-tertiary hover:bg-surface-container rounded transition-colors"
                        >
                          <Pencil size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {filtered.length > 0 && (
          <div className="bg-surface-container-lowest px-6 py-4 border-t border-surface-variant flex items-center justify-between">
            <span className="text-label-sm font-label-sm text-on-surface-variant">
              Mostrando {Math.min((page - 1) * PAGE_SIZE + 1, filtered.length)}–{Math.min(page * PAGE_SIZE, filtered.length)} de {filtered.length} incidentes
            </span>
            <div className="flex items-center gap-1">
              <button
                onClick={() => setPage(page - 1)} disabled={page === 1}
                className="p-1 rounded text-on-surface-variant hover:bg-surface-container disabled:opacity-40 transition-colors"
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
                      'w-8 h-8 rounded-full text-label-md font-label-md flex items-center justify-center transition-colors',
                      p === page
                        ? 'bg-primary-container text-on-primary-container'
                        : 'text-on-surface-variant hover:bg-surface-container',
                    )}
                  >
                    {p}
                  </button>
                )
              })}
              <button
                onClick={() => setPage(page + 1)} disabled={page === pages}
                className="p-1 rounded text-on-surface-variant hover:bg-surface-container disabled:opacity-40 transition-colors"
              >
                <ChevronRight size={20} />
              </button>
            </div>
          </div>
        )}
      </div>

      <IncidentFormModal open={modalOpen} onClose={() => { setModalOpen(false); setEditTarget(null) }} incident={editTarget} sectors={sectors} />
    </div>
  )
}
