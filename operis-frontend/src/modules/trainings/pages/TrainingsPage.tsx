import { useState, useMemo } from 'react'
import {
  GraduationCap, Plus, Pencil, Power, PowerOff, Printer,
  Clock, CalendarDays, ShieldCheck, ShieldOff, RefreshCw, Search,
  TriangleAlert, BookOpen,
} from 'lucide-react'
import { useTrainings, useDeactivateTraining, useReactivateTraining } from '@/modules/trainings/hooks/useTrainings'
import { TrainingFormModal } from '@/modules/trainings/components/TrainingFormModal'
import { AttendanceListModal } from '@/modules/trainings/components/AttendanceListModal'
import { formatValidity } from '@/modules/trainings/types/training.types'
import { paginate, pageCount } from '@/modules/employees/utils/employee.utils'
import { cn } from '@/lib/utils'
import type { TrainingItem, TrainingStatusFilter } from '@/modules/trainings/types/training.types'

const PAGE_SIZE = 10

function SkeletonRow() {
  return (
    <tr className="animate-pulse border-b border-surface-variant">
      {[3, 1, 1, 1, 1].map((w, i) => (
        <td key={i} className="py-4 px-6">
          <div className="h-3.5 bg-surface-container-high rounded" style={{ width: `${w * 60}px` }} />
        </td>
      ))}
      <td className="py-4 px-6" />
    </tr>
  )
}

function SummaryCard({ label, value, icon, classes }: { label: string; value: number; icon: React.ReactNode; classes: string }) {
  return (
    <div className="bg-surface border border-surface-variant rounded-xl p-4 flex items-center gap-4 shadow-sm">
      <div className={cn('w-10 h-10 rounded-lg flex items-center justify-center shrink-0', classes)}>{icon}</div>
      <div>
        <p className="text-label-sm font-label-sm text-on-surface-variant">{label}</p>
        <p className="text-headline-md font-headline-md text-on-surface leading-tight">{value}</p>
      </div>
    </div>
  )
}

export function TrainingsPage() {
  const { data: trainings = [], isLoading, isError, refetch } = useTrainings()
  const deactivate = useDeactivateTraining()
  const reactivate = useReactivateTraining()

  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<TrainingStatusFilter>('all')
  const [mandatoryFilter, setMandatoryFilter] = useState<'' | 'true' | 'false'>('')
  const [page, setPage] = useState(1)

  const [formOpen, setFormOpen] = useState(false)
  const [editTarget, setEditTarget] = useState<TrainingItem | null>(null)
  const [attendanceTarget, setAttendanceTarget] = useState<TrainingItem | null>(null)

  const [confirmDeactivate, setConfirmDeactivate] = useState<TrainingItem | null>(null)

  const filtered = useMemo(() => {
    const q = search.toLowerCase()
    return trainings.filter((t) => {
      if (q && !t.name.toLowerCase().includes(q) && !t.description?.toLowerCase().includes(q)) return false
      if (statusFilter === 'active' && !t.active) return false
      if (statusFilter === 'inactive' && t.active) return false
      if (mandatoryFilter === 'true' && !t.mandatory) return false
      if (mandatoryFilter === 'false' && t.mandatory) return false
      return true
    })
  }, [trainings, search, statusFilter, mandatoryFilter])

  const pages = pageCount(filtered.length, PAGE_SIZE)
  const currentPage = useMemo(() => paginate(filtered, page, PAGE_SIZE), [filtered, page])

  const counts = useMemo(() => ({
    total: trainings.length,
    active: trainings.filter((t) => t.active).length,
    mandatory: trainings.filter((t) => t.mandatory && t.active).length,
    inactive: trainings.filter((t) => !t.active).length,
  }), [trainings])

  const openCreate = () => { setEditTarget(null); setFormOpen(true) }
  const openEdit = (t: TrainingItem) => { setEditTarget(t); setFormOpen(true) }

  const handleToggleActive = (t: TrainingItem) => {
    if (t.active) {
      setConfirmDeactivate(t)
    } else {
      reactivate.mutate(t.id)
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-surface border border-outline-variant rounded-xl p-6 shadow-sm relative overflow-hidden">
        <div className="absolute top-0 right-0 w-56 h-full bg-gradient-to-l from-primary/5 to-transparent pointer-events-none" />
        <div className="relative z-10">
          <h2 className="text-headline-lg font-headline-lg text-on-surface font-bold tracking-tight">
            Catálogo de Treinamentos
          </h2>
          <p className="text-body-md font-body-md text-on-surface-variant mt-1 max-w-2xl">
            Gerencie a matriz de capacitação normativa da empresa. Adicione, edite ou inative cursos e módulos exigidos por função.
          </p>
        </div>
        <button
          onClick={openCreate}
          className="relative z-10 shrink-0 flex items-center gap-2 bg-primary hover:bg-surface-tint text-on-primary px-5 py-2.5 rounded-lg text-label-md font-label-md shadow-sm transition-colors"
        >
          <Plus size={18} /> Novo Treinamento
        </button>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <SummaryCard label="Total" value={counts.total} icon={<BookOpen size={20} />} classes="bg-surface-container text-on-surface-variant" />
        <SummaryCard label="Ativos" value={counts.active} icon={<GraduationCap size={20} />} classes="bg-primary/10 text-primary" />
        <SummaryCard label="Obrigatórios" value={counts.mandatory} icon={<ShieldCheck size={20} />} classes="bg-error/10 text-error" />
        <SummaryCard label="Inativos" value={counts.inactive} icon={<ShieldOff size={20} />} classes="bg-surface-variant text-on-surface-variant" />
      </div>

      {/* Error */}
      {isError && (
        <div className="flex items-center gap-3 bg-error-container text-on-error-container rounded-xl px-5 py-4">
          <TriangleAlert size={20} className="shrink-0" />
          <p className="flex-1 text-body-md font-body-md">Erro ao carregar treinamentos.</p>
          <button onClick={() => refetch()} className="text-label-md font-label-md flex items-center gap-1.5 hover:underline">
            <RefreshCw size={14} /> Tentar novamente
          </button>
        </div>
      )}

      {/* Table card */}
      <div className="bg-surface border border-surface-variant rounded-xl shadow-sm overflow-hidden">
        {/* Toolbar */}
        <div className="p-4 border-b border-surface-variant flex flex-col sm:flex-row gap-3 items-center justify-between bg-surface/50">
          <div className="relative w-full sm:w-80">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant" />
            <input
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1) }}
              placeholder="Filtrar por nome ou NR..."
              className="w-full pl-9 pr-4 py-2 bg-surface border border-outline-variant rounded-lg text-body-md font-body-md text-on-surface placeholder:text-on-surface-variant/60 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all"
            />
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <span className="text-label-sm font-label-sm text-on-surface-variant shrink-0">Exibir:</span>
            <select
              value={statusFilter}
              onChange={(e) => { setStatusFilter(e.target.value as TrainingStatusFilter); setPage(1) }}
              className="bg-surface border border-outline-variant rounded-lg text-body-md font-body-md text-on-surface py-2 pl-3 pr-8 focus:border-primary focus:ring-1 focus:ring-primary outline-none"
            >
              <option value="all">Todos os Status</option>
              <option value="active">Apenas Ativos</option>
              <option value="inactive">Inativos</option>
            </select>
            <select
              value={mandatoryFilter}
              onChange={(e) => { setMandatoryFilter(e.target.value as '' | 'true' | 'false'); setPage(1) }}
              className="bg-surface border border-outline-variant rounded-lg text-body-md font-body-md text-on-surface py-2 pl-3 pr-8 focus:border-primary focus:ring-1 focus:ring-primary outline-none"
            >
              <option value="">Todos</option>
              <option value="true">Obrigatórios</option>
              <option value="false">Opcionais</option>
            </select>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[700px]">
            <thead>
              <tr className="border-b border-surface-variant bg-surface-container-low/60">
                <th className="py-3 px-6 text-label-sm font-label-sm text-on-surface-variant uppercase tracking-wider">Nome do Treinamento</th>
                <th className="py-3 px-6 text-label-sm font-label-sm text-on-surface-variant uppercase tracking-wider">Carga Horária</th>
                <th className="py-3 px-6 text-label-sm font-label-sm text-on-surface-variant uppercase tracking-wider">Validade</th>
                <th className="py-3 px-6 text-label-sm font-label-sm text-on-surface-variant uppercase tracking-wider">Obrigatório</th>
                <th className="py-3 px-6 text-label-sm font-label-sm text-on-surface-variant uppercase tracking-wider">Status</th>
                <th className="py-3 px-6 text-label-sm font-label-sm text-on-surface-variant uppercase tracking-wider text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-variant">
              {isLoading && Array.from({ length: 5 }).map((_, i) => <SkeletonRow key={i} />)}

              {!isLoading && currentPage.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-16 text-center text-on-surface-variant">
                    <GraduationCap size={40} className="mx-auto mb-3 opacity-30" />
                    <p className="text-body-md font-body-md">Nenhum treinamento encontrado.</p>
                  </td>
                </tr>
              )}

              {currentPage.map((t) => (
                <tr key={t.id} className={cn(
                  'hover:bg-primary/5 transition-colors duration-150 group',
                  !t.active && 'bg-surface-container-low/30',
                )}>
                  <td className="py-4 px-6">
                    <div className="flex items-center gap-3">
                      <div className={cn(
                        'w-8 h-8 rounded-lg flex items-center justify-center shrink-0',
                        t.active ? 'bg-tertiary/10 text-tertiary' : 'bg-surface-variant text-outline',
                      )}>
                        <GraduationCap size={16} />
                      </div>
                      <div>
                        <p className={cn(
                          'text-body-md font-body-md font-semibold group-hover:text-primary transition-colors',
                          t.active ? 'text-on-surface' : 'text-on-surface-variant',
                        )}>{t.name}</p>
                        {t.description && (
                          <p className="text-label-sm font-label-sm text-on-surface-variant mt-0.5 line-clamp-1">{t.description}</p>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="py-4 px-6 text-body-md font-body-md text-on-surface-variant">
                    {t.workload != null ? (
                      <div className="flex items-center gap-1.5">
                        <Clock size={14} className="text-outline" />
                        {t.workload}h
                      </div>
                    ) : (
                      <span className="text-outline text-label-sm">—</span>
                    )}
                  </td>
                  <td className="py-4 px-6 text-body-md font-body-md text-on-surface-variant">
                    <div className="flex items-center gap-1.5">
                      <CalendarDays size={14} className="text-outline" />
                      {formatValidity(t.validityDays)}
                    </div>
                  </td>
                  <td className="py-4 px-6">
                    {t.mandatory ? (
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-label-sm font-label-sm font-bold bg-error/10 text-error border border-error/20">
                        SIM
                      </span>
                    ) : (
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-label-sm font-label-sm bg-surface-container text-on-surface-variant border border-outline-variant">
                        NÃO
                      </span>
                    )}
                  </td>
                  <td className="py-4 px-6">
                    {t.active ? (
                      <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-label-sm font-label-sm font-bold bg-primary/10 text-primary border border-primary/20">
                        <span className="w-1.5 h-1.5 rounded-full bg-primary" /> Ativo
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-label-sm font-label-sm bg-surface-variant text-on-surface-variant border border-outline-variant">
                        <span className="w-1.5 h-1.5 rounded-full bg-outline" /> Inativo
                      </span>
                    )}
                  </td>
                  <td className="py-4 px-6 text-right">
                    <div className="flex justify-end gap-1 opacity-60 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={() => setAttendanceTarget(t)}
                        title="Lista de Presença"
                        className="p-1.5 text-on-surface-variant hover:text-tertiary hover:bg-tertiary/10 rounded-lg transition-colors"
                      >
                        <Printer size={18} />
                      </button>
                      <button
                        onClick={() => openEdit(t)}
                        title="Editar"
                        className="p-1.5 text-on-surface-variant hover:text-primary hover:bg-surface-container rounded-lg transition-colors"
                      >
                        <Pencil size={18} />
                      </button>
                      <button
                        onClick={() => handleToggleActive(t)}
                        title={t.active ? 'Inativar' : 'Reativar'}
                        className={cn(
                          'p-1.5 rounded-lg transition-colors',
                          t.active
                            ? 'text-on-surface-variant hover:text-error hover:bg-error/10'
                            : 'text-on-surface-variant hover:text-primary hover:bg-primary/10',
                        )}
                      >
                        {t.active ? <PowerOff size={18} /> : <Power size={18} />}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {filtered.length > 0 && (
          <div className="p-4 border-t border-surface-variant flex flex-col sm:flex-row items-center justify-between gap-3 bg-surface-container-low/50">
            <span className="text-label-sm font-label-sm text-on-surface-variant">
              Mostrando{' '}
              <span className="font-semibold text-on-surface">{Math.min((page - 1) * PAGE_SIZE + 1, filtered.length)}</span>
              {' '}–{' '}
              <span className="font-semibold text-on-surface">{Math.min(page * PAGE_SIZE, filtered.length)}</span>
              {' '}de{' '}
              <span className="font-semibold text-on-surface">{filtered.length}</span> registros
            </span>
            <div className="flex items-center gap-1">
              <button
                onClick={() => setPage(page - 1)} disabled={page === 1}
                className="p-1.5 border border-outline-variant rounded-lg text-on-surface-variant hover:bg-surface-container disabled:opacity-30 transition-colors"
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="15,18 9,12 15,6" /></svg>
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
                      p === page ? 'bg-primary text-on-primary shadow-sm' : 'text-on-surface-variant hover:bg-surface-container border border-transparent hover:border-outline-variant',
                    )}
                  >
                    {p}
                  </button>
                )
              })}
              <button
                onClick={() => setPage(page + 1)} disabled={page === pages}
                className="p-1.5 border border-outline-variant rounded-lg text-on-surface-variant hover:bg-surface-container disabled:opacity-30 transition-colors"
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="9,18 15,12 9,6" /></svg>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Confirm deactivate dialog */}
      {confirmDeactivate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
          <div className="bg-surface rounded-2xl border border-surface-variant shadow-2xl p-6 max-w-md w-full space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-error/10 flex items-center justify-center shrink-0">
                <PowerOff size={20} className="text-error" />
              </div>
              <div>
                <h3 className="text-headline-md font-headline-md text-on-surface font-semibold">Inativar Treinamento</h3>
                <p className="text-label-sm font-label-sm text-on-surface-variant mt-0.5">Esta ação pode ser revertida.</p>
              </div>
            </div>
            <p className="text-body-md font-body-md text-on-surface-variant">
              Deseja inativar o treinamento <strong className="text-on-surface">"{confirmDeactivate.name}"</strong>?
              Ele não aparecerá nos filtros padrão mas pode ser reativado a qualquer momento.
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setConfirmDeactivate(null)}
                className="px-4 py-2 rounded-lg border border-outline-variant text-on-surface-variant text-label-md font-label-md hover:bg-surface-container transition-colors"
              >
                Cancelar
              </button>
              <button
                onClick={() => { deactivate.mutate(confirmDeactivate.id); setConfirmDeactivate(null) }}
                disabled={deactivate.isPending}
                className="px-4 py-2 rounded-lg bg-error text-on-error text-label-md font-label-md hover:opacity-90 transition-opacity disabled:opacity-60"
              >
                Inativar
              </button>
            </div>
          </div>
        </div>
      )}

      <TrainingFormModal
        open={formOpen}
        onClose={() => { setFormOpen(false); setEditTarget(null) }}
        training={editTarget}
      />

      {attendanceTarget && (
        <AttendanceListModal
          open={!!attendanceTarget}
          onClose={() => setAttendanceTarget(null)}
          training={attendanceTarget}
        />
      )}
    </div>
  )
}
