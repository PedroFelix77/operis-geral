import { useState, useMemo } from 'react'
import {
  Stethoscope, Plus, Pencil, Ban, RotateCcw, Search, RefreshCw,
  TriangleAlert, ChevronLeft, ChevronRight, CalendarClock, CheckCircle2, XCircle,
} from 'lucide-react'
import {
  useExams, useEmployeesLite, useDeactivateExam, useReactivateExam,
} from '@/modules/exams/hooks/useExams'
import { ExamFormModal } from '@/modules/exams/components/ExamFormModal'
import {
  TYPE_CONFIG, RESULT_CONFIG, VALIDITY_CONFIG,
  examValidity, formatDate,
} from '@/modules/exams/types/exam.types'
import { paginate, pageCount } from '@/modules/employees/utils/employee.utils'
import { cn } from '@/lib/utils'
import type {
  ExamItem, ExamStatusFilter, ExamTypeFilter,
} from '@/modules/exams/types/exam.types'

const PAGE_SIZE = 10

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

function SkeletonRow() {
  return (
    <tr className="animate-pulse border-b border-surface-variant">
      {Array.from({ length: 6 }).map((_, i) => (
        <td key={i} className="px-6 py-4"><div className="h-3.5 bg-surface-container-high rounded w-24" /></td>
      ))}
      <td className="px-6 py-4" />
    </tr>
  )
}

export function ExamsPage() {
  const { data: exams = [], isLoading, isError, refetch } = useExams()
  const { data: employees = [] } = useEmployeesLite()
  const deactivate = useDeactivateExam()
  const reactivate = useReactivateExam()

  const [search, setSearch] = useState('')
  const [typeFilter, setTypeFilter] = useState<ExamTypeFilter>('all')
  const [statusFilter, setStatusFilter] = useState<ExamStatusFilter>('all')
  const [page, setPage] = useState(1)
  const [formOpen, setFormOpen] = useState(false)
  const [editTarget, setEditTarget] = useState<ExamItem | null>(null)
  const [confirmDeactivate, setConfirmDeactivate] = useState<ExamItem | null>(null)

  const employeeMap = useMemo(
    () => new Map(employees.map((e) => [e.id, e.name])),
    [employees],
  )

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim()
    return exams.filter((ex) => {
      const empName = employeeMap.get(ex.employeeId) ?? ''
      if (q && !empName.toLowerCase().includes(q)) return false
      if (typeFilter !== 'all' && ex.type !== typeFilter) return false
      if (statusFilter !== 'all' && examValidity(ex.expirationDate) !== statusFilter) return false
      return true
    })
  }, [exams, search, typeFilter, statusFilter, employeeMap])

  const pages = pageCount(filtered.length, PAGE_SIZE)
  const currentPage = useMemo(() => paginate(filtered, page, PAGE_SIZE), [filtered, page])

  const counts = useMemo(() => {
    let valid = 0, expiring = 0, expired = 0
    for (const ex of exams) {
      const v = examValidity(ex.expirationDate)
      if (v === 'VALID') valid++
      else if (v === 'EXPIRING') expiring++
      else expired++
    }
    return { total: exams.length, valid, expiring, expired }
  }, [exams])

  const openCreate = () => { setEditTarget(null); setFormOpen(true) }
  const openEdit = (ex: ExamItem) => { setEditTarget(ex); setFormOpen(true) }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-headline-lg font-headline-lg text-on-surface mb-1">Exames Ocupacionais</h2>
          <p className="text-body-md font-body-md text-on-surface-variant">
            Controle de exames médicos (ASO) e validade da aptidão dos colaboradores.
          </p>
        </div>
        <button
          onClick={openCreate}
          className="flex items-center gap-2 bg-primary text-on-primary px-5 py-2.5 rounded-lg text-label-md font-label-md hover:bg-surface-tint transition-colors shadow-sm shrink-0"
        >
          <Plus size={18} /> Novo Exame
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total de Exames" value={counts.total} icon={<Stethoscope size={22} />} classes="bg-primary/10 text-primary" />
        <StatCard label="Válidos" value={counts.valid} icon={<CheckCircle2 size={22} />} classes="bg-primary/10 text-primary" />
        <StatCard label="A Vencer (30d)" value={counts.expiring} icon={<CalendarClock size={22} />} classes="bg-tertiary/10 text-tertiary" />
        <StatCard label="Vencidos" value={counts.expired} icon={<XCircle size={22} />} classes="bg-error/10 text-error" />
      </div>

      {/* Error */}
      {isError && (
        <div className="flex items-center gap-3 bg-error-container text-on-error-container rounded-xl px-5 py-4">
          <TriangleAlert size={20} className="shrink-0" />
          <p className="flex-1 text-body-md font-body-md">Erro ao carregar exames.</p>
          <button onClick={() => refetch()} className="text-label-md font-label-md flex items-center gap-1.5 hover:underline">
            <RefreshCw size={14} /> Tentar novamente
          </button>
        </div>
      )}

      {/* Table */}
      <div className="bg-surface rounded-xl border border-surface-variant shadow-sm overflow-hidden">
        <div className="p-5 border-b border-surface-variant flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="relative w-full sm:w-72">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant" />
            <input
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1) }}
              placeholder="Buscar por colaborador..."
              className="w-full pl-9 pr-3 py-2 bg-surface border border-outline-variant rounded-lg text-body-md font-body-md focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary transition-all"
            />
          </div>
          <div className="flex items-center gap-2">
            <select
              value={typeFilter}
              onChange={(e) => { setTypeFilter(e.target.value as ExamTypeFilter); setPage(1) }}
              className="bg-surface border border-outline-variant rounded-lg text-body-md font-body-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-primary"
            >
              <option value="all">Todos os Tipos</option>
              {Object.entries(TYPE_CONFIG).map(([v, c]) => <option key={v} value={v}>{c.label}</option>)}
            </select>
            <select
              value={statusFilter}
              onChange={(e) => { setStatusFilter(e.target.value as ExamStatusFilter); setPage(1) }}
              className="bg-surface border border-outline-variant rounded-lg text-body-md font-body-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-primary"
            >
              <option value="all">Toda Validade</option>
              <option value="VALID">Válido</option>
              <option value="EXPIRING">A Vencer</option>
              <option value="EXPIRED">Vencido</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-surface-variant bg-surface-container-low/50">
                <th className="px-6 py-4 text-label-sm font-label-sm text-on-surface-variant uppercase tracking-wider">Colaborador</th>
                <th className="px-6 py-4 text-label-sm font-label-sm text-on-surface-variant uppercase tracking-wider">Tipo</th>
                <th className="px-6 py-4 text-label-sm font-label-sm text-on-surface-variant uppercase tracking-wider">Resultado</th>
                <th className="px-6 py-4 text-label-sm font-label-sm text-on-surface-variant uppercase tracking-wider">Vencimento</th>
                <th className="px-6 py-4 text-label-sm font-label-sm text-on-surface-variant uppercase tracking-wider">Status</th>
                <th className="px-6 py-4 text-label-sm font-label-sm text-on-surface-variant uppercase tracking-wider text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-variant">
              {isLoading && Array.from({ length: 5 }).map((_, i) => <SkeletonRow key={i} />)}

              {!isLoading && currentPage.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-16 text-center text-on-surface-variant">
                    <Stethoscope size={40} className="mx-auto mb-3 opacity-30" />
                    <p className="text-body-md font-body-md">Nenhum exame encontrado.</p>
                  </td>
                </tr>
              )}

              {currentPage.map((ex) => {
                const validity = examValidity(ex.expirationDate)
                const vcfg = VALIDITY_CONFIG[validity]
                const rcfg = RESULT_CONFIG[ex.result]
                return (
                  <tr key={ex.id} className={cn('hover:bg-[#F1F8E9] transition-colors group', !ex.active && 'opacity-60')}>
                    <td className="px-6 py-4">
                      <div className="text-body-md font-body-md font-medium text-on-surface">
                        {employeeMap.get(ex.employeeId) ?? <span className="text-on-surface-variant font-mono text-sm">#{ex.employeeId.slice(0, 8)}</span>}
                      </div>
                      {ex.doctorName && <div className="text-label-sm font-label-sm text-on-surface-variant">{ex.doctorName}</div>}
                    </td>
                    <td className="px-6 py-4">
                      <span className={cn('inline-flex items-center px-2.5 py-0.5 rounded-full text-label-sm font-label-sm font-medium', TYPE_CONFIG[ex.type].classes)}>
                        {TYPE_CONFIG[ex.type].label}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className={cn('inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-label-sm font-label-sm font-medium', rcfg.classes)}>
                        <span className={cn('w-1.5 h-1.5 rounded-full', rcfg.dot)} /> {rcfg.label}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-body-md text-on-surface">{formatDate(ex.expirationDate)}</td>
                    <td className="px-6 py-4">
                      {ex.active ? (
                        <span className={cn('inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-label-sm font-label-sm font-medium', vcfg.classes)}>
                          <span className={cn('w-1.5 h-1.5 rounded-full', vcfg.dot)} /> {vcfg.label}
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-label-sm font-label-sm font-medium bg-surface-variant text-on-surface-variant border border-outline-variant">
                          <span className="w-1.5 h-1.5 rounded-full bg-on-surface-variant" /> Inativo
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-1 opacity-60 group-hover:opacity-100 transition-opacity">
                        <button onClick={() => openEdit(ex)} title="Editar" className="p-1.5 text-on-surface-variant hover:text-primary rounded-lg hover:bg-primary/10 transition-colors">
                          <Pencil size={18} />
                        </button>
                        {ex.active ? (
                          <button onClick={() => setConfirmDeactivate(ex)} title="Desativar" className="p-1.5 text-on-surface-variant hover:text-error rounded-lg hover:bg-error/10 transition-colors">
                            <Ban size={18} />
                          </button>
                        ) : (
                          <button onClick={() => reactivate.mutate(ex.id)} title="Reativar" className="p-1.5 text-on-surface-variant hover:text-secondary rounded-lg hover:bg-secondary/10 transition-colors">
                            <RotateCcw size={18} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>

        {filtered.length > 0 && (
          <div className="p-4 border-t border-surface-variant flex items-center justify-between">
            <span className="text-label-sm font-label-sm text-on-surface-variant">
              Mostrando {Math.min((page - 1) * PAGE_SIZE + 1, filtered.length)}-{Math.min(page * PAGE_SIZE, filtered.length)} de {filtered.length} exames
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
              <h3 className="text-headline-md font-headline-md text-on-surface font-semibold">Desativar Exame</h3>
            </div>
            <p className="text-body-md font-body-md text-on-surface-variant">
              Deseja desativar este exame de <strong className="text-on-surface">{employeeMap.get(confirmDeactivate.employeeId) ?? 'colaborador'}</strong>?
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

      <ExamFormModal
        open={formOpen}
        onClose={() => { setFormOpen(false); setEditTarget(null) }}
        exam={editTarget}
        employees={employees}
      />
    </div>
  )
}
