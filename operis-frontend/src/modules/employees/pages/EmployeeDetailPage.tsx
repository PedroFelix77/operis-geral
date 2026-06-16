import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import {
  ArrowLeft, Pencil, Download, Calendar, Hash, IdCard, Building2,
  ShieldCheck, GraduationCap, Stethoscope, AlertTriangle, BarChart3,
  Plus, ChevronLeft, ChevronRight, FileText, History,
  User, ArrowRight, Check, Package, RefreshCw, PackageX,
} from 'lucide-react'
import { useEmployeeDetail, useEmployeeIncidents } from '@/modules/employees/hooks/useEmployeeDetail'
import { EmployeeEditModal } from '@/modules/employees/components/EmployeeEditModal'
import { AssignEpiModal } from '@/modules/employees/components/AssignEpiModal'
import { RegisterEmployeeTrainingModal } from '@/modules/employees/components/RegisterEmployeeTrainingModal'
import { RegisterEmployeeExamModal } from '@/modules/employees/components/RegisterEmployeeExamModal'
import { ReturnEpiModal } from '@/modules/employees/components/ReturnEpiModal'
import { avatarPalette, initials, paginate, pageCount } from '@/modules/employees/utils/employee.utils'
import type { DetailTab, EmployeeEpiEnriched, EmployeeTrainingEnriched, EmployeeExamRaw, EmployeeIncidentRaw } from '@/modules/employees/types/employeeDetail.types'

// ─── Label maps ───────────────────────────────────────────────────────────────
const EPI_STATUS_CONFIG = {
  VALID: { label: 'VÁLIDO', classes: 'bg-primary/10 text-primary border border-primary/20', dot: 'bg-primary' },
  EXPIRED: { label: 'VENCIDO', classes: 'bg-error-container text-on-error-container border border-error/20', dot: 'bg-error' },
  PENDING_RENEWAL: { label: 'PENDENTE', classes: 'bg-yellow-100 text-yellow-800 border border-yellow-200', dot: 'bg-yellow-600' },
  RETURNED: { label: 'DEVOLVIDO', classes: 'bg-surface-container text-on-surface-variant border border-outline-variant', dot: 'bg-outline-variant' },
} as const

const TRAINING_STATUS_CONFIG = {
  VALID: { label: 'VÁLIDO', classes: 'bg-primary/10 text-primary border border-primary/20', dot: 'bg-primary' },
  EXPIRED: { label: 'VENCIDO', classes: 'bg-error-container text-on-error-container border border-error/20', dot: 'bg-error' },
  PENDING: { label: 'PENDENTE', classes: 'bg-yellow-100 text-yellow-800 border border-yellow-200', dot: 'bg-yellow-600' },
} as const

const EXAM_RESULT_CONFIG = {
  FIT: { label: 'APTO', classes: 'bg-primary/10 text-primary border border-primary/20', dot: 'bg-primary' },
  FIT_WITH_RESTRICTIONS: { label: 'APTO C/ REST.', classes: 'bg-yellow-100 text-yellow-800 border border-yellow-200', dot: 'bg-yellow-600' },
  UNFIT: { label: 'INAPTO', classes: 'bg-error-container text-on-error-container border border-error/20', dot: 'bg-error' },
} as const

const EXAM_TYPE_LABEL: Record<string, string> = {
  ADMISSION: 'Admissional',
  PERIODIC: 'Periódico',
  DISMISSAL: 'Demissional',
  RETURN_TO_WORK: 'Retorno ao Trabalho',
  ROLE_CHANGE: 'Mudança de Função',
}

const INCIDENT_CLASS_CONFIG: Record<string, { label: string; classes: string }> = {
  NEAR_MISS: { label: 'Quase Acidente', classes: 'bg-yellow-100 text-yellow-800 border border-yellow-200' },
  ACCIDENT_WITHOUT_LEAVE: { label: 'Acid. sem Afastamento', classes: 'bg-orange-100 text-orange-800 border border-orange-200' },
  ACCIDENT_WITH_LEAVE: { label: 'Acid. com Afastamento', classes: 'bg-error-container text-on-error-container border border-error/20' },
  FATAL: { label: 'Fatal', classes: 'bg-error text-on-error border border-error' },
}

function formatDate(dateStr: string | null | undefined): string {
  if (!dateStr) return '—'
  try {
    return new Date(dateStr).toLocaleDateString('pt-BR')
  } catch {
    return dateStr
  }
}

// ─── Pagination helpers ───────────────────────────────────────────────────────
const PAGE_SIZE = 5

function usePagination(total: number) {
  const [page, setPage] = useState(1)
  const pages = pageCount(total, PAGE_SIZE)
  return { page, setPage, pages }
}

function PaginationBar({ page, pages, total, setPage }: { page: number; pages: number; total: number; setPage: (p: number) => void }) {
  if (total === 0) return null
  const start = (page - 1) * PAGE_SIZE + 1
  const end = Math.min(page * PAGE_SIZE, total)
  return (
    <div className="p-4 bg-surface border-t border-surface-variant flex items-center justify-between text-body-md font-body-md text-on-surface-variant">
      <span>Mostrando {start} a {end} de {total} registros</span>
      <div className="flex items-center gap-1">
        <button onClick={() => setPage(page - 1)} disabled={page === 1} className="w-8 h-8 rounded flex items-center justify-center hover:bg-surface-container disabled:opacity-40 transition-colors">
          <ChevronLeft size={18} />
        </button>
        {Array.from({ length: pages }, (_, i) => i + 1).map((p) => (
          <button key={p} onClick={() => setPage(p)} className={`w-8 h-8 rounded flex items-center justify-center transition-colors text-label-md font-label-md ${p === page ? 'bg-primary/10 text-primary font-semibold' : 'hover:bg-surface-container'}`}>
            {p}
          </button>
        ))}
        <button onClick={() => setPage(page + 1)} disabled={page === pages} className="w-8 h-8 rounded flex items-center justify-center hover:bg-surface-container disabled:opacity-40 transition-colors">
          <ChevronRight size={18} />
        </button>
      </div>
    </div>
  )
}

// ─── EPI Tab ──────────────────────────────────────────────────────────────────
type EpiStatusFilter = 'ALL' | 'VALID' | 'EXPIRED' | 'PENDING_RENEWAL' | 'RETURNED'

function EpiTab({
  epis,
  onAssign,
  onReturn,
}: {
  epis: EmployeeEpiEnriched[]
  onAssign: () => void
  onReturn: (epi: EmployeeEpiEnriched) => void
}) {
  const [statusFilter, setStatusFilter] = useState<EpiStatusFilter>('ALL')
  const filtered = statusFilter === 'ALL' ? epis : epis.filter((e) => e.status === statusFilter)
  const { page, setPage, pages } = usePagination(filtered.length)
  const rows = paginate(filtered, page, PAGE_SIZE)
  return (
    <div className="bg-surface rounded-xl border border-surface-variant overflow-hidden flex flex-col shadow-sm">
      <div className="p-5 border-b border-surface-variant flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-surface">
        <div>
          <h3 className="text-headline-md font-headline-md text-on-surface">Controle de Equipamentos</h3>
          <p className="text-body-md font-body-md text-on-surface-variant mt-1">Histórico de entrega e validade dos EPIs deste colaborador.</p>
        </div>
        <button
          type="button"
          onClick={onAssign}
          className="bg-primary text-on-primary hover:bg-surface-tint transition-colors px-4 py-2 rounded-lg text-label-md font-label-md flex items-center gap-2 shadow-sm shrink-0"
        >
          <Plus size={18} /> Registrar Entrega de EPI
        </button>
      </div>
      <div className="px-5 py-3 bg-surface-container-low border-b border-surface-variant flex gap-3">
        <select
          value={statusFilter}
          onChange={(e) => { setStatusFilter(e.target.value as EpiStatusFilter); setPage(1) }}
          className="flex items-center gap-2 bg-surface border border-outline-variant px-3 py-1.5 rounded text-label-md font-label-md text-on-surface-variant hover:bg-surface-container transition-colors cursor-pointer"
        >
          <option value="ALL">Status: Todos</option>
          <option value="VALID">Válidos</option>
          <option value="EXPIRED">Vencidos</option>
          <option value="PENDING_RENEWAL">Pendentes</option>
          <option value="RETURNED">Devolvidos</option>
        </select>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-surface-variant bg-surface">
              <th className="py-3 px-5 text-label-md font-label-md text-on-surface-variant uppercase tracking-wider">Nome do EPI</th>
              <th className="py-3 px-5 text-label-md font-label-md text-on-surface-variant uppercase tracking-wider">Data Entrega</th>
              <th className="py-3 px-5 text-label-md font-label-md text-on-surface-variant uppercase tracking-wider">Validade</th>
              <th className="py-3 px-5 text-label-md font-label-md text-on-surface-variant uppercase tracking-wider">Status</th>
              <th className="py-3 px-5 text-label-md font-label-md text-on-surface-variant uppercase tracking-wider text-right">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-surface-variant text-body-md font-body-md text-on-surface bg-surface">
            {rows.length === 0 && (
              <tr>
                <td colSpan={5} className="py-12 text-center text-on-surface-variant">
                  <Package size={36} className="mx-auto mb-3 opacity-30" />
                  <p>Nenhum EPI registrado.</p>
                </td>
              </tr>
            )}
            {rows.map((epi) => {
              const sc = EPI_STATUS_CONFIG[epi.status] ?? EPI_STATUS_CONFIG.RETURNED
              return (
                <tr key={epi.id} className="hover:bg-[#F1F8E9] transition-colors group">
                  <td className="py-4 px-5">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded bg-surface-container flex items-center justify-center text-on-surface-variant shrink-0">
                        <Package size={18} />
                      </div>
                      <div>
                        <p className="font-medium text-on-surface">{epi.epiName}</p>
                        {epi.caNumber && <p className="text-label-sm font-label-sm text-on-surface-variant">CA: {epi.caNumber}</p>}
                      </div>
                    </div>
                  </td>
                  <td className="py-4 px-5">{formatDate(epi.deliveryDate)}</td>
                  <td className="py-4 px-5 text-on-surface-variant">{formatDate(epi.expirationDate)}</td>
                  <td className="py-4 px-5">
                    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-label-sm font-label-sm font-semibold ${sc.classes}`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${sc.dot}`} />
                      {sc.label}
                    </span>
                  </td>
                  <td className="py-4 px-5 text-right">
                    {epi.status !== 'RETURNED' && epi.active && (
                      <button
                        type="button"
                        onClick={() => onReturn(epi)}
                        className="w-8 h-8 rounded-full inline-flex items-center justify-center text-on-surface-variant opacity-0 group-hover:opacity-100 transition-opacity hover:bg-surface-variant hover:text-error"
                        title="Registrar devolução"
                      >
                        <PackageX size={18} />
                      </button>
                    )}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      <PaginationBar page={page} pages={pages} total={filtered.length} setPage={setPage} />
    </div>
  )
}

// ─── Training Tab ─────────────────────────────────────────────────────────────
function TrainingTab({ trainings, onRegister }: { trainings: EmployeeTrainingEnriched[]; onRegister: () => void }) {
  const { page, setPage, pages } = usePagination(trainings.length)
  const rows = paginate(trainings, page, PAGE_SIZE)
  return (
    <div className="bg-surface rounded-xl border border-surface-variant overflow-hidden flex flex-col shadow-sm">
      <div className="p-5 border-b border-surface-variant flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-surface">
        <div>
          <h3 className="text-headline-md font-headline-md text-on-surface">Treinamentos Realizados</h3>
          <p className="text-body-md font-body-md text-on-surface-variant mt-1">Histórico de treinamentos e certificações do colaborador.</p>
        </div>
        <button
          type="button"
          onClick={onRegister}
          className="bg-primary text-on-primary hover:bg-surface-tint transition-colors px-4 py-2 rounded-lg text-label-md font-label-md flex items-center gap-2 shadow-sm shrink-0"
        >
          <Plus size={18} /> Registrar Treinamento
        </button>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-surface-variant bg-surface">
              <th className="py-3 px-5 text-label-md font-label-md text-on-surface-variant uppercase tracking-wider">Treinamento</th>
              <th className="py-3 px-5 text-label-md font-label-md text-on-surface-variant uppercase tracking-wider">Conclusão</th>
              <th className="py-3 px-5 text-label-md font-label-md text-on-surface-variant uppercase tracking-wider">Validade</th>
              <th className="py-3 px-5 text-label-md font-label-md text-on-surface-variant uppercase tracking-wider">Instituição</th>
              <th className="py-3 px-5 text-label-md font-label-md text-on-surface-variant uppercase tracking-wider">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-surface-variant text-body-md font-body-md text-on-surface bg-surface">
            {rows.length === 0 && (
              <tr>
                <td colSpan={5} className="py-12 text-center text-on-surface-variant">
                  <GraduationCap size={36} className="mx-auto mb-3 opacity-30" />
                  <p>Nenhum treinamento registrado.</p>
                </td>
              </tr>
            )}
            {rows.map((t) => {
              const sc = TRAINING_STATUS_CONFIG[t.status] ?? TRAINING_STATUS_CONFIG.EXPIRED
              return (
                <tr key={t.id} className="hover:bg-[#F1F8E9] transition-colors group">
                  <td className="py-4 px-5">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded bg-surface-container flex items-center justify-center text-on-surface-variant shrink-0">
                        <GraduationCap size={18} />
                      </div>
                      <div>
                        <p className="font-medium text-on-surface">{t.trainingName}</p>
                        {t.mandatory && <p className="text-label-sm font-label-sm text-error">Obrigatório</p>}
                      </div>
                    </div>
                  </td>
                  <td className="py-4 px-5">{formatDate(t.completionDate)}</td>
                  <td className="py-4 px-5 text-on-surface-variant">{formatDate(t.expirationDate)}</td>
                  <td className="py-4 px-5 text-on-surface-variant">{t.institution || '—'}</td>
                  <td className="py-4 px-5">
                    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-label-sm font-label-sm font-semibold ${sc.classes}`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${sc.dot}`} />
                      {sc.label}
                    </span>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      <PaginationBar page={page} pages={pages} total={trainings.length} setPage={setPage} />
    </div>
  )
}

// ─── Exam Tab ─────────────────────────────────────────────────────────────────
function ExamTab({ exams, onRegister }: { exams: EmployeeExamRaw[]; onRegister: () => void }) {
  const { page, setPage, pages } = usePagination(exams.length)
  const rows = paginate(exams, page, PAGE_SIZE)
  const expiredCount = exams.filter((e) => {
    const expired = new Date(e.expirationDate) < new Date()
    return e.active && (expired || e.result === 'UNFIT')
  }).length
  return (
    <div className="bg-surface rounded-xl border border-surface-variant overflow-hidden flex flex-col shadow-sm">
      <div className="p-5 border-b border-surface-variant flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-surface">
        <div>
          <h3 className="text-headline-md font-headline-md text-on-surface">Exames Ocupacionais (ASO)</h3>
          <p className="text-body-md font-body-md text-on-surface-variant mt-1">Histórico de exames de saúde e atestados de saúde ocupacional.</p>
        </div>
        <button
          type="button"
          onClick={onRegister}
          className="bg-primary text-on-primary hover:bg-surface-tint transition-colors px-4 py-2 rounded-lg text-label-md font-label-md flex items-center gap-2 shadow-sm shrink-0"
        >
          <Plus size={18} /> Registrar Exame
        </button>
      </div>
      {expiredCount > 0 && (
        <div className="mx-5 mt-4 mb-2 flex items-center gap-2 bg-error-container text-on-error-container rounded-lg px-4 py-3 text-body-md font-body-md">
          <AlertTriangle size={18} className="shrink-0" />
          <span><strong>{expiredCount}</strong> exame{expiredCount > 1 ? 's' : ''} vencido{expiredCount > 1 ? 's' : ''} ou inapto. Regularização necessária.</span>
        </div>
      )}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse mt-2">
          <thead>
            <tr className="border-b border-surface-variant bg-surface">
              <th className="py-3 px-5 text-label-md font-label-md text-on-surface-variant uppercase tracking-wider">Tipo</th>
              <th className="py-3 px-5 text-label-md font-label-md text-on-surface-variant uppercase tracking-wider">Data Realização</th>
              <th className="py-3 px-5 text-label-md font-label-md text-on-surface-variant uppercase tracking-wider">Validade</th>
              <th className="py-3 px-5 text-label-md font-label-md text-on-surface-variant uppercase tracking-wider">Médico / CRM</th>
              <th className="py-3 px-5 text-label-md font-label-md text-on-surface-variant uppercase tracking-wider">Resultado</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-surface-variant text-body-md font-body-md text-on-surface bg-surface">
            {rows.length === 0 && (
              <tr>
                <td colSpan={5} className="py-12 text-center text-on-surface-variant">
                  <Stethoscope size={36} className="mx-auto mb-3 opacity-30" />
                  <p>Nenhum exame registrado.</p>
                </td>
              </tr>
            )}
            {rows.map((ex) => {
              const rc = EXAM_RESULT_CONFIG[ex.result] ?? EXAM_RESULT_CONFIG.UNFIT
              const isExpired = new Date(ex.expirationDate) < new Date()
              return (
                <tr key={ex.id} className={`hover:bg-[#F1F8E9] transition-colors group ${isExpired ? 'bg-error-container/20' : ''}`}>
                  <td className="py-4 px-5">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded bg-surface-container flex items-center justify-center text-on-surface-variant shrink-0">
                        <Stethoscope size={18} />
                      </div>
                      <p className="font-medium text-on-surface">{EXAM_TYPE_LABEL[ex.type] ?? ex.type}</p>
                    </div>
                  </td>
                  <td className="py-4 px-5">{formatDate(ex.completionDate)}</td>
                  <td className={`py-4 px-5 ${isExpired ? 'text-error font-medium' : 'text-on-surface-variant'}`}>{formatDate(ex.expirationDate)}</td>
                  <td className="py-4 px-5 text-on-surface-variant">{ex.doctorName ? `${ex.doctorName} / ${ex.doctorCrm}` : '—'}</td>
                  <td className="py-4 px-5">
                    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-label-sm font-label-sm font-semibold ${rc.classes}`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${rc.dot}`} />
                      {rc.label}
                    </span>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      <PaginationBar page={page} pages={pages} total={exams.length} setPage={setPage} />
    </div>
  )
}

// ─── Incident Tab ─────────────────────────────────────────────────────────────
function IncidentTab({ incidents, isLoading }: { incidents: EmployeeIncidentRaw[]; isLoading: boolean }) {
  const { page, setPage, pages } = usePagination(incidents.length)
  const rows = paginate(incidents, page, PAGE_SIZE)
  if (isLoading) {
    return (
      <div className="bg-surface rounded-xl border border-surface-variant p-8 text-center text-on-surface-variant shadow-sm animate-pulse">
        Carregando incidentes do setor…
      </div>
    )
  }
  return (
    <div className="bg-surface rounded-xl border border-surface-variant overflow-hidden flex flex-col shadow-sm">
      <div className="p-5 border-b border-surface-variant bg-surface">
        <h3 className="text-headline-md font-headline-md text-on-surface">Incidentes do Setor</h3>
        <p className="text-body-md font-body-md text-on-surface-variant mt-1">Incidentes registrados no setor deste colaborador.</p>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-surface-variant bg-surface">
              <th className="py-3 px-5 text-label-md font-label-md text-on-surface-variant uppercase tracking-wider">Ocorrência</th>
              <th className="py-3 px-5 text-label-md font-label-md text-on-surface-variant uppercase tracking-wider">Data</th>
              <th className="py-3 px-5 text-label-md font-label-md text-on-surface-variant uppercase tracking-wider">Classificação</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-surface-variant text-body-md font-body-md text-on-surface bg-surface">
            {rows.length === 0 && (
              <tr>
                <td colSpan={4} className="py-12 text-center text-on-surface-variant">
                  <AlertTriangle size={36} className="mx-auto mb-3 opacity-30" />
                  <p>Nenhum incidente registrado no setor.</p>
                </td>
              </tr>
            )}
            {rows.map((inc) => {
              const cc = INCIDENT_CLASS_CONFIG[inc.classification] ?? { label: inc.classification, classes: 'bg-surface-container text-on-surface border border-outline-variant' }
              return (
                <tr key={inc.id} className="hover:bg-[#F1F8E9] transition-colors group">
                  <td className="py-4 px-5">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded bg-surface-container flex items-center justify-center text-on-surface-variant shrink-0">
                        <AlertTriangle size={18} />
                      </div>
                      <div>
                        <p className="font-medium text-on-surface">{inc.title}</p>
                        {inc.description && <p className="text-label-sm font-label-sm text-on-surface-variant line-clamp-1">{inc.description}</p>}
                      </div>
                    </div>
                  </td>
                  <td className="py-4 px-5">{formatDate(inc.occurrenceDate)}</td>
                  <td className="py-4 px-5">
                    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-label-sm font-label-sm font-semibold ${cc.classes}`}>
                      {cc.label}
                    </span>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      <PaginationBar page={page} pages={pages} total={incidents.length} setPage={setPage} />
    </div>
  )
}

// ─── Compliance Ring ──────────────────────────────────────────────────────────
const CIRCUMFERENCE = 2 * Math.PI * 40 // ~251.2

function complianceRingColor(pct: number) {
  if (pct >= 80) return 'text-primary'
  if (pct >= 60) return 'text-yellow-500'
  return 'text-error'
}

// ─── Skeleton ─────────────────────────────────────────────────────────────────
function DetailSkeleton() {
  return (
    <div className="animate-pulse space-y-6">
      <div className="h-6 w-48 bg-surface-variant rounded" />
      <div className="bg-surface rounded-xl border border-surface-variant p-6 h-36" />
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-8 bg-surface rounded-xl border border-surface-variant h-64" />
        <div className="xl:col-span-4 bg-surface rounded-xl border border-surface-variant h-64" />
      </div>
    </div>
  )
}

// ─── Main Page ────────────────────────────────────────────────────────────────
export function EmployeeDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState<DetailTab>('epis')
  const [editOpen, setEditOpen] = useState(false)
  const [assignEpiOpen, setAssignEpiOpen] = useState(false)
  const [registerTrainingOpen, setRegisterTrainingOpen] = useState(false)
  const [registerExamOpen, setRegisterExamOpen] = useState(false)
  const [returnEpiTarget, setReturnEpiTarget] = useState<EmployeeEpiEnriched | null>(null)

  const {
    employee, epis, trainings, exams, sectors, positions, epiCatalogue, trainingCatalogue,
    sectorName, positionName, sectorId, isLoading, isError, isRefreshing, refetch,
  } = useEmployeeDetail(id ?? '')

  const incidentsQuery = useEmployeeIncidents(sectorId)
  const incidents = incidentsQuery.data ?? []

  // Compute compliance
  const activeEpis = epis.filter((e) => e.active && e.status !== 'RETURNED')
  const validEpis = activeEpis.filter((e) => e.status === 'VALID')
  const activeTrainings = trainings.filter((t) => t.active)
  const validTrainings = activeTrainings.filter((t) => t.status === 'VALID')
  const activeExams = exams.filter((ex) => ex.active)
  const validExams = activeExams.filter((ex) => ex.result === 'FIT' || ex.result === 'FIT_WITH_RESTRICTIONS')

  const epiScore = activeEpis.length > 0 ? validEpis.length / activeEpis.length : 1
  const trainingScore = activeTrainings.length > 0 ? validTrainings.length / activeTrainings.length : 1
  const examScore = activeExams.length > 0 ? validExams.length / activeExams.length : 1
  const overallPct = Math.round((epiScore * 0.4 + trainingScore * 0.3 + examScore * 0.3) * 100)

  const ringOffset = CIRCUMFERENCE * (1 - overallPct / 100)

  const lastExam = activeExams.sort((a, b) => new Date(b.completionDate).getTime() - new Date(a.completionDate).getTime())[0]
  const examOverdue = lastExam && new Date(lastExam.expirationDate) < new Date()
  const examOverdueDays = examOverdue
    ? Math.floor((Date.now() - new Date(lastExam.expirationDate).getTime()) / 86_400_000)
    : 0

  const last12mIncidents = incidents.filter((inc) => {
    const d = new Date(inc.occurrenceDate)
    return d >= new Date(Date.now() - 365 * 86_400_000)
  }).length

  const expiredExamsCount = activeExams.filter((ex) => ex.result === 'UNFIT' || new Date(ex.expirationDate) < new Date()).length

  const avatarClass = employee ? avatarPalette(employee.name) : ''
  const avatarInitials = employee ? initials(employee.name) : ''

  function handlePrintEpiSheet() {
    if (!employee) return
    const rows = epis
      .filter((e) => e.active && e.status !== 'RETURNED')
      .map((e) => {
        const sc = EPI_STATUS_CONFIG[e.status] ?? EPI_STATUS_CONFIG.RETURNED
        return `<tr>
          <td>${e.epiName}</td>
          <td>${e.caNumber ?? '—'}</td>
          <td>${formatDate(e.deliveryDate)}</td>
          <td>${formatDate(e.expirationDate)}</td>
          <td>${sc.label}</td>
        </tr>`
      })
      .join('')

    const html = `<!DOCTYPE html><html lang="pt-BR"><head><meta charset="UTF-8"/>
      <title>Ficha de EPI — ${employee.name}</title>
      <style>
        body { font-family: Arial, sans-serif; padding: 24px; font-size: 11pt; }
        h1 { color: #2e7d32; margin-bottom: 4px; }
        .meta { color: #555; margin-bottom: 20px; }
        table { width: 100%; border-collapse: collapse; }
        th, td { border: 1px solid #ccc; padding: 8px; text-align: left; }
        th { background: #e8f5e9; }
      </style></head><body>
      <h1>Ficha de EPI</h1>
      <p class="meta"><strong>${employee.name}</strong> · ${positionName} · ${sectorName} · CPF ${employee.cpf}</p>
      <table>
        <thead><tr><th>EPI</th><th>CA</th><th>Entrega</th><th>Validade</th><th>Status</th></tr></thead>
        <tbody>${rows || '<tr><td colspan="5">Nenhum EPI ativo registrado.</td></tr>'}</tbody>
      </table>
      <script>window.onload=()=>window.print()</script>
    </body></html>`

    const win = window.open('', '_blank', 'width=900,height=700')
    if (win) {
      win.document.write(html)
      win.document.close()
    }
  }

  if (isLoading) return <DetailSkeleton />

  if (isError || !employee) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[40vh] gap-4 text-center text-on-surface-variant">
        <AlertTriangle size={48} className="text-error opacity-60" />
        <p className="text-headline-md font-headline-md text-on-surface">Colaborador não encontrado</p>
        <button onClick={() => navigate('/employees')} className="text-primary hover:underline text-label-md font-label-md flex items-center gap-1">
          <ArrowLeft size={16} /> Voltar para colaboradores
        </button>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Breadcrumb */}
      <div className="flex items-center justify-between gap-4">
        <button
          onClick={() => navigate('/employees')}
          className="flex items-center gap-1.5 text-on-surface-variant text-label-md font-label-md hover:text-primary transition-colors"
        >
          <ArrowLeft size={16} />
          Voltar para Colaboradores
        </button>
        <button
          type="button"
          onClick={() => refetch()}
          disabled={isRefreshing}
          className="flex items-center gap-1.5 text-on-surface-variant text-label-md font-label-md hover:text-primary transition-colors disabled:opacity-50"
        >
          <RefreshCw size={16} className={isRefreshing ? 'animate-spin' : ''} />
          Atualizar
        </button>
      </div>

      {/* Profile Hero */}
      <div className="bg-surface rounded-xl border border-surface-variant p-6 flex flex-col md:flex-row items-start md:items-center gap-6 relative overflow-hidden shadow-sm">
        <div className="absolute right-0 top-0 w-64 h-full bg-gradient-to-l from-primary/5 to-transparent pointer-events-none" />

        {/* Avatar */}
        <div className="relative shrink-0">
          <div className={`w-24 h-24 rounded-full flex items-center justify-center text-headline-lg font-headline-lg border-4 border-surface shadow-sm ${avatarClass}`}>
            {avatarInitials}
          </div>
          {employee.active && (
            <div className="absolute bottom-0 right-0 w-6 h-6 bg-primary rounded-full border-2 border-surface flex items-center justify-center shadow-sm" title="Ativo">
              <Check size={14} className="text-on-primary" />
            </div>
          )}
        </div>

        {/* Info */}
        <div className="flex-1 z-10">
          <h2 className="text-headline-lg font-headline-lg text-on-surface tracking-tight">{employee.name}</h2>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 mt-2">
            <div className="flex items-center gap-1.5 text-body-md font-body-md text-on-surface-variant">
              <IdCard size={18} className="text-primary" />
              <span className="font-medium text-on-surface">{positionName}</span>
            </div>
            <span className="w-1 h-1 rounded-full bg-outline-variant hidden md:block" />
            <div className="flex items-center gap-1.5 text-body-md font-body-md text-on-surface-variant">
              <Building2 size={18} className="text-tertiary" />
              <span>{sectorName}</span>
            </div>
            <span className="w-1 h-1 rounded-full bg-outline-variant hidden md:block" />
            <div className="flex items-center gap-1.5 text-body-md font-body-md text-on-surface-variant">
              <Calendar size={18} />
              <span>Admissão: {formatDate(employee.admissionDate)}</span>
            </div>
            {employee.registrationNumber && (
              <>
                <span className="w-1 h-1 rounded-full bg-outline-variant hidden md:block" />
                <div className="flex items-center gap-1.5 text-body-md font-body-md text-on-surface-variant">
                  <Hash size={18} />
                  <span>Matrícula: {employee.registrationNumber}</span>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Actions */}
        <div className="shrink-0 flex flex-col md:items-end gap-3 w-full md:w-auto mt-4 md:mt-0 z-10">
          <button
            type="button"
            onClick={() => setEditOpen(true)}
            className="bg-primary text-on-primary hover:bg-surface-tint transition-colors px-5 py-2.5 rounded-lg text-label-md font-label-md flex items-center justify-center gap-2 w-full md:w-auto shadow-sm"
          >
            <Pencil size={18} /> Editar Perfil
          </button>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={handlePrintEpiSheet}
              className="w-10 h-10 rounded-lg border border-outline-variant text-on-surface-variant hover:bg-surface-container transition-colors flex items-center justify-center bg-surface"
              title="Gerar ficha de EPI"
            >
              <Download size={20} />
            </button>
          </div>
        </div>
      </div>

      {/* Two-column grid */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Left Column: Tabs */}
        <div className="xl:col-span-8 flex flex-col gap-6">
          {/* Tab bar */}
          <div className="bg-surface border-b border-surface-variant flex px-4 gap-2 sticky top-16 z-20 rounded-t-xl shadow-sm">
            {(
              [
                { key: 'epis', label: 'EPIs', icon: <ShieldCheck size={18} />, badge: activeEpis.length - validEpis.length > 0 ? activeEpis.length - validEpis.length : null },
                { key: 'trainings', label: 'Treinamentos', icon: <GraduationCap size={18} />, badge: null },
                { key: 'exams', label: 'Exames', icon: <Stethoscope size={18} />, badge: expiredExamsCount > 0 ? expiredExamsCount : null },
                { key: 'incidents', label: 'Incidentes', icon: <AlertTriangle size={18} />, badge: null },
              ] as const
            ).map(({ key, label, icon, badge }) => (
              <button
                key={key}
                onClick={() => setActiveTab(key)}
                className={`py-4 px-3 border-b-2 text-label-md font-label-md flex items-center gap-2 transition-colors ${
                  activeTab === key
                    ? 'text-primary font-bold border-primary'
                    : 'text-on-surface-variant hover:text-on-surface border-transparent'
                }`}
              >
                {icon}
                {label}
                {badge != null && (
                  <span className="bg-error text-on-error rounded-full px-1.5 py-0.5 text-[10px] leading-none">{badge}</span>
                )}
              </button>
            ))}
          </div>

          {/* Tab content */}
          {activeTab === 'epis' && (
            <EpiTab epis={epis} onAssign={() => setAssignEpiOpen(true)} onReturn={setReturnEpiTarget} />
          )}
          {activeTab === 'trainings' && (
            <TrainingTab trainings={trainings} onRegister={() => setRegisterTrainingOpen(true)} />
          )}
          {activeTab === 'exams' && (
            <ExamTab exams={exams} onRegister={() => setRegisterExamOpen(true)} />
          )}
          {activeTab === 'incidents' && <IncidentTab incidents={incidents} isLoading={incidentsQuery.isLoading} />}
        </div>

        {/* Right Column: Sidebar summary */}
        <div className="xl:col-span-4 flex flex-col gap-6">
          {/* Compliance Card */}
          <div className="bg-surface rounded-xl border border-surface-variant p-6 relative overflow-hidden shadow-sm">
            <div className="absolute inset-0 bg-gradient-to-br from-surface to-surface-container-low pointer-events-none" />
            <div className="relative z-10">
              <h3 className="text-headline-md font-headline-md text-on-surface mb-6 flex items-center gap-2">
                <BarChart3 size={20} className="text-primary" />
                Resumo de Conformidade
              </h3>

              {/* SVG Ring */}
              <div className="flex justify-center mb-8">
                <div className="relative w-32 h-32 flex items-center justify-center">
                  <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                    <circle cx="50" cy="50" r="40" fill="transparent" stroke="currentColor" strokeWidth="8" className="text-surface-container" />
                    <circle
                      cx="50" cy="50" r="40"
                      fill="transparent"
                      stroke="currentColor"
                      strokeWidth="8"
                      strokeLinecap="round"
                      strokeDasharray={CIRCUMFERENCE}
                      strokeDashoffset={ringOffset}
                      className={`stroke-current transition-all duration-700 ${complianceRingColor(overallPct)}`}
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className={`text-headline-xl font-headline-xl ${complianceRingColor(overallPct)}`}>{overallPct}%</span>
                    <span className="text-label-sm font-label-sm text-on-surface-variant uppercase">Geral</span>
                  </div>
                </div>
              </div>

              {/* Mini metrics */}
              <div className="grid grid-cols-2 gap-3 mb-6">
                <div className="bg-surface border border-surface-variant rounded-lg p-3">
                  <div className="text-label-md font-label-md text-on-surface-variant mb-1 flex items-center gap-1.5">
                    <ShieldCheck size={14} /> EPIs
                  </div>
                  <div className="flex items-baseline gap-2">
                    <span className="text-headline-lg font-headline-lg text-on-surface">{validEpis.length}/{activeEpis.length}</span>
                    <span className={`text-label-sm font-label-sm font-medium ${activeEpis.length - validEpis.length > 0 ? 'text-yellow-600' : 'text-primary'}`}>
                      {activeEpis.length - validEpis.length > 0 ? 'Pendentes' : 'Em dia'}
                    </span>
                  </div>
                </div>

                <div className="bg-surface border border-surface-variant rounded-lg p-3">
                  <div className="text-label-md font-label-md text-on-surface-variant mb-1 flex items-center gap-1.5">
                    <GraduationCap size={14} /> Trein.
                  </div>
                  <div className="flex items-baseline gap-2">
                    <span className="text-headline-lg font-headline-lg text-on-surface">
                      {activeTrainings.length > 0 ? `${Math.round(trainingScore * 100)}%` : '—'}
                    </span>
                    <span className={`text-label-sm font-label-sm font-medium ${trainingScore === 1 ? 'text-primary' : 'text-yellow-600'}`}>
                      {trainingScore === 1 ? 'Em dia' : 'Pendente'}
                    </span>
                  </div>
                </div>

                <div className="bg-surface border border-surface-variant rounded-lg p-3">
                  <div className="text-label-md font-label-md text-on-surface-variant mb-1 flex items-center gap-1.5">
                    <Stethoscope size={14} /> ASO
                  </div>
                  <div className="flex items-baseline gap-2">
                    {examOverdue ? (
                      <>
                        <span className="text-headline-lg font-headline-lg text-error">Venc.</span>
                        <span className="text-label-sm font-label-sm text-error font-medium">Há {examOverdueDays}d</span>
                      </>
                    ) : (
                      <>
                        <span className="text-headline-lg font-headline-lg text-on-surface">{validExams.length}/{activeExams.length}</span>
                        <span className="text-label-sm font-label-sm text-primary font-medium">Em dia</span>
                      </>
                    )}
                  </div>
                </div>

                <div className="bg-surface border border-surface-variant rounded-lg p-3">
                  <div className="text-label-md font-label-md text-on-surface-variant mb-1 flex items-center gap-1.5">
                    <AlertTriangle size={14} /> Incid.
                  </div>
                  <div className="flex items-baseline gap-2">
                    <span className="text-headline-lg font-headline-lg text-on-surface">{last12mIncidents}</span>
                    <span className="text-label-sm font-label-sm text-on-surface-variant">Últ. 12m</span>
                  </div>
                </div>
              </div>

              {/* Quick actions */}
              <div className="space-y-2">
                <button
                  type="button"
                  onClick={handlePrintEpiSheet}
                  className="w-full flex items-center justify-between p-3 rounded-lg border border-transparent hover:border-surface-variant hover:bg-surface-container transition-all text-body-md font-body-md text-on-surface text-left group"
                >
                  <span className="flex items-center gap-2">
                    <FileText size={18} className="text-tertiary" /> Gerar Ficha de EPI
                  </span>
                  <ArrowRight size={18} className="text-on-surface-variant opacity-0 group-hover:opacity-100 transition-opacity" />
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('epis')}
                  className="w-full flex items-center justify-between p-3 rounded-lg border border-transparent hover:border-surface-variant hover:bg-surface-container transition-all text-body-md font-body-md text-on-surface text-left group"
                >
                  <span className="flex items-center gap-2">
                    <History size={18} className="text-tertiary" /> Ver Histórico Completo
                  </span>
                  <ArrowRight size={18} className="text-on-surface-variant opacity-0 group-hover:opacity-100 transition-opacity" />
                </button>
              </div>
            </div>
          </div>

          {/* Manager card */}
          <div className="bg-surface rounded-xl border border-surface-variant p-5 flex items-center gap-4 shadow-sm">
            <div className="w-12 h-12 rounded-full bg-surface-container flex items-center justify-center shrink-0 border border-outline-variant">
              <User size={22} className="text-on-surface-variant" />
            </div>
            <div>
              <p className="text-label-sm font-label-sm text-on-surface-variant uppercase tracking-wider mb-0.5">Setor</p>
              <p className="text-body-md font-body-md font-medium text-on-surface">{sectorName}</p>
              <p className="text-label-sm font-label-sm text-on-surface-variant mt-0.5">{positionName}</p>
            </div>
          </div>
        </div>
      </div>

      <EmployeeEditModal
        open={editOpen}
        onClose={() => setEditOpen(false)}
        employee={employee}
        sectors={sectors}
        positions={positions}
      />
      <AssignEpiModal
        open={assignEpiOpen}
        onClose={() => setAssignEpiOpen(false)}
        employeeId={employee.id}
        employeeName={employee.name}
        epiCatalogue={epiCatalogue}
      />
      <RegisterEmployeeTrainingModal
        open={registerTrainingOpen}
        onClose={() => setRegisterTrainingOpen(false)}
        employeeId={employee.id}
        employeeName={employee.name}
        trainingCatalogue={trainingCatalogue}
      />
      <RegisterEmployeeExamModal
        open={registerExamOpen}
        onClose={() => setRegisterExamOpen(false)}
        employeeId={employee.id}
        employeeName={employee.name}
      />
      <ReturnEpiModal
        open={!!returnEpiTarget}
        onClose={() => setReturnEpiTarget(null)}
        employeeId={employee.id}
        epi={returnEpiTarget}
      />
    </div>
  )
}
