import { useState, useMemo } from 'react'
import {
  FileSearch, Download, Eye, Search, RefreshCw, TriangleAlert,
  ChevronLeft, ChevronRight, Filter,
} from 'lucide-react'
import { useAuditLogs } from '@/modules/audit/hooks/useAuditLogs'
import { AuditDetailModal } from '@/modules/audit/components/AuditDetailModal'
import {
  ACTION_CONFIG, classifyAction, entityLabel,
  ENTITY_FILTER_OPTIONS, SOURCE_FILTER_OPTIONS,
} from '@/modules/audit/types/audit.types'
import { paginate, pageCount } from '@/modules/employees/utils/employee.utils'
import { cn } from '@/lib/utils'
import type { AuditLogItem } from '@/modules/audit/types/audit.types'

const PAGE_SIZE = 12

function userInitials(email: string | null): string {
  if (!email) return '??'
  const name = email.split('@')[0]
  const parts = name.split(/[.\-_]/)
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase()
  return name.slice(0, 2).toUpperCase()
}

function exportCsv(logs: AuditLogItem[]) {
  const headers = ['Data/Hora', 'Origem', 'Evento', 'Entidade', 'EntidadeID', 'Usuario', 'Perfil', 'IP']
  const rows = logs.map((l) => [
    l.occurredAt ? new Date(l.occurredAt).toLocaleString('pt-BR') : '',
    l.source,
    l.eventType,
    entityLabel(l.entity),
    l.entityId ?? '',
    l.email ?? '',
    l.profile ?? '',
    l.ipAddress ?? '',
  ])
  const csv = [headers, ...rows]
    .map((r) => r.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(';'))
    .join('\n')
  const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `auditoria_${new Date().toISOString().slice(0, 10)}.csv`
  a.click()
  URL.revokeObjectURL(url)
}

function SkeletonRow() {
  return (
    <tr className="animate-pulse border-b border-outline-variant">
      {[1.2, 1, 1.3, 1.5, 1].map((w, i) => (
        <td key={i} className="px-6 py-4"><div className="h-3.5 bg-surface-container-high rounded" style={{ width: `${w * 70}px` }} /></td>
      ))}
      <td className="px-6 py-4" />
    </tr>
  )
}

export function AuditPage() {
  const [entity, setEntity] = useState('')
  const [source, setSource] = useState('')
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [detail, setDetail] = useState<AuditLogItem | null>(null)

  const { data: logs = [], isLoading, isError, refetch, isFetching } = useAuditLogs(entity, source)

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim()
    if (!q) return logs
    return logs.filter((l) =>
      (l.email ?? '').toLowerCase().includes(q) ||
      (l.eventType ?? '').toLowerCase().includes(q) ||
      (l.entity ?? '').toLowerCase().includes(q) ||
      (l.ipAddress ?? '').includes(q),
    )
  }, [logs, search])

  const pages = pageCount(filtered.length, PAGE_SIZE)
  const currentPage = useMemo(() => paginate(filtered, page, PAGE_SIZE), [filtered, page])

  const clearFilters = () => { setEntity(''); setSource(''); setSearch(''); setPage(1) }
  const hasFilters = !!(entity || source || search)

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h2 className="text-headline-lg font-headline-lg text-on-surface">Registro de Auditoria</h2>
          <p className="text-body-md font-body-md text-on-surface-variant mt-1">
            Histórico completo de ações e alterações no sistema.
          </p>
        </div>
        <button
          onClick={() => exportCsv(filtered)}
          disabled={filtered.length === 0}
          className="flex items-center gap-2 px-4 py-2 border border-outline rounded-lg text-body-md font-body-md text-on-surface bg-surface hover:bg-surface-container transition-colors shadow-sm disabled:opacity-50"
        >
          <Download size={18} /> Exportar CSV
        </button>
      </div>

      {/* Filters */}
      <section className="bg-surface border border-outline-variant rounded-xl shadow-sm p-5 relative overflow-hidden">
        <div className="absolute -right-20 -top-20 w-64 h-64 bg-primary/5 rounded-full blur-3xl pointer-events-none" />
        <div className="flex flex-wrap items-end gap-4 relative z-10">
          <div className="flex-1 min-w-[200px]">
            <label className="block text-label-sm font-label-sm text-on-surface-variant mb-1.5 uppercase tracking-wider">Buscar</label>
            <div className="relative">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant/60" />
              <input
                value={search}
                onChange={(e) => { setSearch(e.target.value); setPage(1) }}
                placeholder="Email, evento, IP..."
                className="w-full pl-9 pr-3 py-2 bg-surface-container-low border border-outline-variant rounded-lg text-body-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
              />
            </div>
          </div>

          <div className="flex-1 min-w-[200px]">
            <label className="block text-label-sm font-label-sm text-on-surface-variant mb-1.5 uppercase tracking-wider">Módulo/Entidade</label>
            <select
              value={entity}
              onChange={(e) => { setEntity(e.target.value); if (e.target.value) setSource(''); setPage(1) }}
              className="w-full bg-surface-container-low border border-outline-variant rounded-lg text-body-md text-on-surface px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
            >
              {ENTITY_FILTER_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
          </div>

          <div className="flex-1 min-w-[200px]">
            <label className="block text-label-sm font-label-sm text-on-surface-variant mb-1.5 uppercase tracking-wider">Origem</label>
            <select
              value={source}
              onChange={(e) => { setSource(e.target.value); if (e.target.value) setEntity(''); setPage(1) }}
              disabled={!!entity}
              className="w-full bg-surface-container-low border border-outline-variant rounded-lg text-body-md text-on-surface px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all disabled:opacity-50"
            >
              {SOURCE_FILTER_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
          </div>

          <div className="flex gap-2">
            {hasFilters && (
              <button
                onClick={clearFilters}
                className="h-[42px] px-4 border border-outline-variant text-on-surface-variant rounded-lg text-label-md font-label-md hover:bg-surface-container transition-colors flex items-center gap-2"
              >
                <Filter size={16} /> Limpar
              </button>
            )}
            <button
              onClick={() => refetch()}
              className="h-[42px] px-6 bg-primary text-on-primary rounded-lg text-label-md font-label-md hover:bg-surface-tint shadow-sm transition-all flex items-center gap-2"
            >
              <RefreshCw size={16} className={cn(isFetching && 'animate-spin')} /> Atualizar
            </button>
          </div>
        </div>
        {entity && (
          <p className="text-label-sm font-label-sm text-on-surface-variant mt-3 relative z-10">
            Filtro por módulo tem precedência sobre origem.
          </p>
        )}
      </section>

      {/* Error */}
      {isError && (
        <div className="flex items-center gap-3 bg-error-container text-on-error-container rounded-xl px-5 py-4">
          <TriangleAlert size={20} className="shrink-0" />
          <p className="flex-1 text-body-md font-body-md">Erro ao carregar registros de auditoria.</p>
          <button onClick={() => refetch()} className="text-label-md font-label-md flex items-center gap-1.5 hover:underline">
            <RefreshCw size={14} /> Tentar novamente
          </button>
        </div>
      )}

      {/* Table */}
      <div className="bg-surface border border-outline-variant rounded-xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-surface-container-low border-b border-outline-variant">
                <th className="px-6 py-4 text-label-sm font-label-sm text-on-surface-variant uppercase tracking-wider">Data/Hora</th>
                <th className="px-6 py-4 text-label-sm font-label-sm text-on-surface-variant uppercase tracking-wider">Evento</th>
                <th className="px-6 py-4 text-label-sm font-label-sm text-on-surface-variant uppercase tracking-wider">Entidade</th>
                <th className="px-6 py-4 text-label-sm font-label-sm text-on-surface-variant uppercase tracking-wider">Usuário</th>
                <th className="px-6 py-4 text-label-sm font-label-sm text-on-surface-variant uppercase tracking-wider">IP Origem</th>
                <th className="px-6 py-4 text-right text-label-sm font-label-sm text-on-surface-variant uppercase tracking-wider">Ação</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant">
              {isLoading && Array.from({ length: 6 }).map((_, i) => <SkeletonRow key={i} />)}

              {!isLoading && currentPage.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-16 text-center text-on-surface-variant">
                    <FileSearch size={40} className="mx-auto mb-3 opacity-30" />
                    <p className="text-body-md font-body-md">Nenhum registro encontrado.</p>
                  </td>
                </tr>
              )}

              {currentPage.map((log) => {
                const kind = classifyAction(log)
                const cfg = ACTION_CONFIG[kind]
                const dt = log.occurredAt ? new Date(log.occurredAt) : null
                return (
                  <tr key={log.id} className="hover:bg-[#F1F8E9] transition-colors group cursor-pointer" onClick={() => setDetail(log)}>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-on-surface font-medium text-body-md">{dt ? dt.toLocaleDateString('pt-BR') : '—'}</div>
                      <div className="text-label-sm font-label-sm text-on-surface-variant">{dt ? dt.toLocaleTimeString('pt-BR') : ''}</div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={cn('inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-label-sm font-label-sm', cfg.classes)}>
                        <span className={cn('w-1.5 h-1.5 rounded-full', cfg.dot)} />
                        {cfg.label}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-on-surface font-medium text-body-md">{entityLabel(log.entity)}</div>
                      {log.entityId && <div className="text-label-sm font-label-sm text-on-surface-variant font-mono">#{log.entityId.slice(0, 8)}</div>}
                    </td>
                    <td className="px-6 py-4">
                      {log.email ? (
                        <div className="flex items-center gap-2">
                          <div className="w-6 h-6 rounded-full bg-surface-container-high flex items-center justify-center text-xs font-bold text-on-surface shrink-0">
                            {userInitials(log.email)}
                          </div>
                          <div className="min-w-0">
                            <div className="text-on-surface text-body-md truncate max-w-[180px]">{log.email}</div>
                            {log.profile && <div className="text-label-sm font-label-sm text-on-surface-variant">{log.profile}</div>}
                          </div>
                        </div>
                      ) : (
                        <span className="text-on-surface-variant text-label-sm italic">Sistema</span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-on-surface-variant font-mono text-sm">{log.ipAddress ?? '—'}</td>
                    <td className="px-6 py-4 text-right">
                      <button
                        onClick={(e) => { e.stopPropagation(); setDetail(log) }}
                        title="Ver Detalhes"
                        className="p-1.5 rounded text-tertiary hover:bg-tertiary-container/20 transition-colors opacity-0 group-hover:opacity-100"
                      >
                        <Eye size={20} />
                      </button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {filtered.length > 0 && (
          <div className="px-6 py-4 border-t border-outline-variant bg-surface flex items-center justify-between">
            <span className="text-body-md text-on-surface-variant">
              Mostrando <span className="font-medium text-on-surface">{Math.min((page - 1) * PAGE_SIZE + 1, filtered.length)}</span> a{' '}
              <span className="font-medium text-on-surface">{Math.min(page * PAGE_SIZE, filtered.length)}</span> de{' '}
              <span className="font-medium text-on-surface">{filtered.length}</span> registros
            </span>
            <div className="flex items-center gap-1">
              <button onClick={() => setPage(page - 1)} disabled={page === 1} className="p-2 rounded border border-outline-variant text-on-surface-variant hover:bg-surface-container disabled:opacity-50 transition-colors">
                <ChevronLeft size={20} />
              </button>
              {Array.from({ length: Math.min(pages, 5) }, (_, i) => {
                const p = page <= 3 ? i + 1 : page - 2 + i
                if (p < 1 || p > pages) return null
                return (
                  <button key={p} onClick={() => setPage(p)} className={cn(
                    'w-8 h-8 rounded text-label-md font-label-md flex items-center justify-center transition-colors',
                    p === page ? 'bg-primary text-on-primary' : 'border border-outline-variant text-on-surface hover:bg-surface-container',
                  )}>{p}</button>
                )
              })}
              <button onClick={() => setPage(page + 1)} disabled={page === pages} className="p-2 rounded border border-outline-variant text-on-surface-variant hover:bg-surface-container disabled:opacity-50 transition-colors">
                <ChevronRight size={20} />
              </button>
            </div>
          </div>
        )}
      </div>

      <AuditDetailModal open={!!detail} onClose={() => setDetail(null)} log={detail} />
    </div>
  )
}
