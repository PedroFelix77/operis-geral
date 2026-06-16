import { useState, useMemo } from 'react'
import { useQueries } from '@tanstack/react-query'
import {
  Shield, CheckCircle2, XCircle, Package, Clock, RefreshCw,
  TriangleAlert, ChevronLeft, ChevronRight, MessageSquare,
} from 'lucide-react'
import {
  useEpiRequests, useApproveRequest, useRejectRequest, useDeliverRequest,
} from '@/modules/epi-requests/hooks/useEpiRequests'
import { STATUS_CONFIG } from '@/modules/epi-requests/types/epiRequest.types'
import { fetchEmployees, fetchEpiCatalogue, employeeKeys } from '@/modules/employees/services/employeeService'
import { paginate, pageCount } from '@/modules/employees/utils/employee.utils'
import { cn } from '@/lib/utils'
import type { EpiRequestItem, EpiRequestStatus } from '@/modules/epi-requests/types/epiRequest.types'

const PAGE_SIZE = 10

const STATUS_TABS: { value: EpiRequestStatus | 'ALL'; label: string; icon: React.ReactNode }[] = [
  { value: 'ALL', label: 'Todas', icon: <Shield size={14} /> },
  { value: 'PENDING', label: 'Pendentes', icon: <Clock size={14} /> },
  { value: 'APPROVED', label: 'Aprovadas', icon: <CheckCircle2 size={14} /> },
  { value: 'REJECTED', label: 'Rejeitadas', icon: <XCircle size={14} /> },
  { value: 'DELIVERED', label: 'Entregues', icon: <Package size={14} /> },
]

function timeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 60) return `${mins}min atrás`
  const hours = Math.floor(mins / 60)
  if (hours < 24) return `${hours}h atrás`
  return `${Math.floor(hours / 24)}d atrás`
}

interface HandleModalProps {
  request: EpiRequestItem
  action: 'approve' | 'reject'
  onClose: () => void
}

function HandleModal({ request, action, onClose }: HandleModalProps) {
  const [note, setNote] = useState('')
  const approve = useApproveRequest(onClose)
  const reject = useRejectRequest(onClose)
  const isPending = approve.isPending || reject.isPending

  const handle = () => {
    if (action === 'approve') approve.mutate({ id: request.id, note: note.trim() || undefined })
    else reject.mutate({ id: request.id, note: note.trim() || undefined })
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
      <div className="bg-surface rounded-2xl border border-surface-variant shadow-2xl p-6 max-w-sm w-full space-y-4">
        <div className="flex items-center gap-3">
          <div className={cn(
            'w-10 h-10 rounded-full flex items-center justify-center shrink-0',
            action === 'approve' ? 'bg-primary/10' : 'bg-error/10',
          )}>
            {action === 'approve'
              ? <CheckCircle2 size={20} className="text-primary" />
              : <XCircle size={20} className="text-error" />}
          </div>
          <h3 className="text-headline-md font-headline-md text-on-surface font-semibold">
            {action === 'approve' ? 'Aprovar Solicitação' : 'Rejeitar Solicitação'}
          </h3>
        </div>
        <p className="text-body-md font-body-md text-on-surface-variant">
          {action === 'approve'
            ? 'Ao aprovar, a solicitação ficará disponível para entrega física ao colaborador.'
            : 'Informe o motivo da rejeição para que o colaborador possa re-solicitar se necessário.'}
        </p>
        <div>
          <label className="block text-label-md font-label-md text-on-surface mb-1.5">
            Observação {action === 'reject' && <span className="text-error">*</span>}
          </label>
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            rows={3}
            placeholder={action === 'approve' ? 'Opcional...' : 'Motivo da rejeição...'}
            className="w-full px-3 py-2 rounded-lg border border-outline-variant text-body-md text-on-surface bg-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary resize-none"
          />
        </div>
        <div className="flex justify-end gap-2">
          <button onClick={onClose} disabled={isPending} className="px-4 py-2 rounded-lg border border-outline-variant text-on-surface-variant text-label-md font-label-md hover:bg-surface-container transition-colors disabled:opacity-50">
            Cancelar
          </button>
          <button
            onClick={handle}
            disabled={isPending || (action === 'reject' && !note.trim())}
            className={cn(
              'px-4 py-2 rounded-lg text-label-md font-label-md flex items-center gap-2 transition-colors disabled:opacity-60',
              action === 'approve'
                ? 'bg-primary text-on-primary hover:bg-surface-tint'
                : 'bg-error text-on-error hover:opacity-90',
            )}
          >
            {isPending ? <RefreshCw size={14} className="animate-spin" /> : null}
            {action === 'approve' ? 'Aprovar' : 'Rejeitar'}
          </button>
        </div>
      </div>
    </div>
  )
}

export function EpiRequestsPage() {
  const [statusTab, setStatusTab] = useState<EpiRequestStatus | 'ALL'>('ALL')
  const [page, setPage] = useState(1)
  const [handleModal, setHandleModal] = useState<{ request: EpiRequestItem; action: 'approve' | 'reject' } | null>(null)

  const { data: requests = [], isLoading, isError, refetch } = useEpiRequests(
    statusTab === 'ALL' ? undefined : statusTab,
  )
  const deliver = useDeliverRequest()

  const [employeesQ, episQ] = useQueries({
    queries: [
      { queryKey: employeeKeys.list(), queryFn: fetchEmployees, staleTime: 5 * 60 * 1000 },
      { queryKey: employeeKeys.epiCatalogue(), queryFn: fetchEpiCatalogue, staleTime: 5 * 60 * 1000 },
    ],
  })

  const employeeMap = useMemo(
    () => new Map((employeesQ.data ?? []).map((e) => [e.id, e.name])),
    [employeesQ.data],
  )
  const epiMap = useMemo(
    () => new Map((episQ.data ?? []).map((e) => [e.id, e.name])),
    [episQ.data],
  )

  const counts = useMemo(() => ({
    ALL: requests.length,
    PENDING: requests.filter((r) => r.status === 'PENDING').length,
    APPROVED: requests.filter((r) => r.status === 'APPROVED').length,
    REJECTED: requests.filter((r) => r.status === 'REJECTED').length,
    DELIVERED: requests.filter((r) => r.status === 'DELIVERED').length,
  }), [requests])

  const pages = pageCount(requests.length, PAGE_SIZE)
  const currentPage = useMemo(() => paginate(requests, page, PAGE_SIZE), [requests, page])

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-headline-lg font-headline-lg text-on-surface">Fila de Solicitações de EPI</h2>
          <p className="text-body-md font-body-md text-on-surface-variant mt-1">
            Aprovações, rejeições e entregas de equipamentos de proteção individual.
          </p>
        </div>
        <button
          onClick={() => refetch()}
          className="flex items-center gap-2 border border-outline-variant text-on-surface-variant px-4 py-2 rounded-lg text-label-md font-label-md hover:bg-surface-container transition-colors shrink-0"
        >
          <RefreshCw size={14} /> Atualizar
        </button>
      </div>

      {/* Status tabs */}
      <div className="flex flex-wrap gap-2">
        {STATUS_TABS.map((tab) => {
          const count = counts[tab.value] ?? 0
          const isActive = statusTab === tab.value
          return (
            <button
              key={tab.value}
              onClick={() => { setStatusTab(tab.value); setPage(1) }}
              className={cn(
                'flex items-center gap-1.5 px-4 py-2 rounded-full text-label-md font-label-md border transition-colors',
                isActive
                  ? 'bg-primary text-on-primary border-primary'
                  : 'border-outline-variant text-on-surface-variant hover:bg-surface-container',
              )}
            >
              {tab.icon} {tab.label}
              {count > 0 && (
                <span className={cn(
                  'text-label-sm font-label-sm rounded-full px-1.5 py-0.5 min-w-[18px] text-center',
                  isActive ? 'bg-on-primary/20' : 'bg-surface-container',
                )}>
                  {count}
                </span>
              )}
            </button>
          )
        })}
      </div>

      {/* Error */}
      {isError && (
        <div className="flex items-center gap-3 bg-error-container text-on-error-container rounded-xl px-5 py-4">
          <TriangleAlert size={20} className="shrink-0" />
          <p className="flex-1 text-body-md font-body-md">Erro ao carregar solicitações.</p>
          <button onClick={() => refetch()} className="text-label-md font-label-md flex items-center gap-1.5 hover:underline">
            <RefreshCw size={14} /> Tentar novamente
          </button>
        </div>
      )}

      {/* Table */}
      <div className="bg-surface rounded-xl border border-surface-variant shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[700px]">
            <thead>
              <tr className="bg-surface-container-lowest border-b border-surface-variant">
                <th className="px-6 py-4 text-label-sm font-label-sm text-on-surface-variant uppercase tracking-wider">Colaborador</th>
                <th className="px-6 py-4 text-label-sm font-label-sm text-on-surface-variant uppercase tracking-wider">EPI Solicitado</th>
                <th className="px-6 py-4 text-label-sm font-label-sm text-on-surface-variant uppercase tracking-wider">Motivo</th>
                <th className="px-6 py-4 text-label-sm font-label-sm text-on-surface-variant uppercase tracking-wider">Status</th>
                <th className="px-6 py-4 text-label-sm font-label-sm text-on-surface-variant uppercase tracking-wider">Data</th>
                <th className="px-6 py-4 text-right text-label-sm font-label-sm text-on-surface-variant uppercase tracking-wider">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-variant">
              {isLoading && Array.from({ length: 5 }).map((_, i) => (
                <tr key={i} className="animate-pulse border-b border-surface-variant">
                  {[2, 1.5, 2, 1, 0.8].map((w, j) => (
                    <td key={j} className="px-6 py-4">
                      <div className="h-3.5 bg-surface-container-high rounded" style={{ width: `${w * 70}px` }} />
                    </td>
                  ))}
                  <td className="px-6 py-4" />
                </tr>
              ))}

              {!isLoading && currentPage.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-16 text-center text-on-surface-variant">
                    <Shield size={40} className="mx-auto mb-3 opacity-30" />
                    <p className="text-body-md font-body-md">Nenhuma solicitação encontrada.</p>
                  </td>
                </tr>
              )}

              {currentPage.map((req) => {
                const cfg = STATUS_CONFIG[req.status]
                const employeeName = employeeMap.get(req.employeeId) ?? '—'
                const epiName = epiMap.get(req.epiId) ?? '—'

                return (
                  <tr key={req.id} className="hover:bg-surface-container-low transition-colors group">
                    <td className="px-6 py-4">
                      <p className="text-body-md font-body-md font-medium text-on-surface">{employeeName}</p>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-1.5">
                        <Shield size={14} className="text-primary shrink-0" />
                        <span className="text-body-md font-body-md text-on-surface">{epiName}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 max-w-[200px]">
                      <p className="text-body-md font-body-md text-on-surface-variant truncate" title={req.reason}>
                        {req.reason}
                      </p>
                      {req.responseNote && (
                        <div className="flex items-center gap-1 mt-0.5 text-label-sm font-label-sm text-outline">
                          <MessageSquare size={11} /> {req.responseNote}
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <span className={cn(
                        'inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-label-sm font-label-sm',
                        cfg.classes,
                      )}>
                        <span className={cn('w-1.5 h-1.5 rounded-full shrink-0', cfg.dot)} />
                        {cfg.label}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-body-md font-body-md text-on-surface-variant whitespace-nowrap">
                      {timeAgo(req.createdAt)}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        {req.status === 'PENDING' && (
                          <>
                            <button
                              onClick={() => setHandleModal({ request: req, action: 'approve' })}
                              title="Aprovar"
                              className="p-1.5 text-on-surface-variant hover:text-primary hover:bg-primary/10 rounded-lg transition-colors"
                            >
                              <CheckCircle2 size={18} />
                            </button>
                            <button
                              onClick={() => setHandleModal({ request: req, action: 'reject' })}
                              title="Rejeitar"
                              className="p-1.5 text-on-surface-variant hover:text-error hover:bg-error/10 rounded-lg transition-colors"
                            >
                              <XCircle size={18} />
                            </button>
                          </>
                        )}
                        {req.status === 'APPROVED' && (
                          <button
                            onClick={() => deliver.mutate(req.id)}
                            disabled={deliver.isPending}
                            title="Marcar como Entregue"
                            className="p-1.5 text-on-surface-variant hover:text-secondary hover:bg-secondary/10 rounded-lg transition-colors disabled:opacity-50"
                          >
                            <Package size={18} />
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

        {/* Pagination */}
        {requests.length > 0 && (
          <div className="px-6 py-4 border-t border-surface-variant flex items-center justify-between bg-surface-container-lowest">
            <span className="text-label-sm font-label-sm text-on-surface-variant">
              {Math.min((page - 1) * PAGE_SIZE + 1, requests.length)}–{Math.min(page * PAGE_SIZE, requests.length)} de {requests.length}
            </span>
            <div className="flex items-center gap-1">
              <button onClick={() => setPage(page - 1)} disabled={page === 1} className="p-1 rounded text-on-surface-variant hover:bg-surface-container disabled:opacity-40">
                <ChevronLeft size={18} />
              </button>
              {Array.from({ length: Math.min(pages, 5) }, (_, i) => {
                const p = page <= 3 ? i + 1 : page - 2 + i
                if (p < 1 || p > pages) return null
                return (
                  <button key={p} onClick={() => setPage(p)} className={cn(
                    'w-8 h-8 rounded-lg text-label-md font-label-md transition-colors',
                    p === page ? 'bg-primary text-on-primary' : 'text-on-surface-variant hover:bg-surface-container',
                  )}>{p}</button>
                )
              })}
              <button onClick={() => setPage(page + 1)} disabled={page === pages} className="p-1 rounded text-on-surface-variant hover:bg-surface-container disabled:opacity-40">
                <ChevronRight size={18} />
              </button>
            </div>
          </div>
        )}
      </div>

      {handleModal && (
        <HandleModal
          request={handleModal.request}
          action={handleModal.action}
          onClose={() => setHandleModal(null)}
        />
      )}
    </div>
  )
}
