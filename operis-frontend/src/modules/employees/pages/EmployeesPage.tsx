import { useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  TriangleAlert, RefreshCw,
  Search, X, Eye, Pencil, ChevronLeft, ChevronRight, UserPlus,
} from 'lucide-react'
import { EmployeeFormModal } from '@/modules/employees/components/EmployeeFormModal'
import { useEmployees } from '@/modules/employees/hooks/useEmployees'
import {
  applyFilters,
  avatarPalette,
  COMPLIANCE_CONFIG,
  initials,
  maskCpf,
  paginate,
  pageCount,
} from '@/modules/employees/utils/employee.utils'
import type { ComplianceStatus, EmployeeFilters } from '@/modules/employees/types/employee.types'
import { cn } from '@/lib/utils'

const PAGE_SIZE = 10

const EMPTY_FILTERS: EmployeeFilters = {
  search: '',
  sectorId: '',
  complianceStatus: '',
}

function EmployeesSkeletonRow() {
  return (
    <tr>
      {[...Array(6)].map((_, i) => (
        <td key={i} className="p-4">
          <div className="h-4 bg-surface-container rounded animate-pulse" />
        </td>
      ))}
    </tr>
  )
}

function PaginationButton({
  page, current, onClick,
}: { page: number; current: number; onClick: (p: number) => void }) {
  return (
    <button
      onClick={() => onClick(page)}
      className={cn(
        'w-8 h-8 rounded-lg flex items-center justify-center text-sm font-semibold transition-colors',
        page === current
          ? 'bg-primary text-on-primary'
          : 'text-on-surface hover:bg-surface-container-low',
      )}
    >
      {page}
    </button>
  )
}

function buildPageRange(current: number, total: number): (number | '…')[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1)
  const pages: (number | '…')[] = [1]
  if (current > 3) pages.push('…')
  for (let i = Math.max(2, current - 1); i <= Math.min(total - 1, current + 1); i++) pages.push(i)
  if (current < total - 2) pages.push('…')
  pages.push(total)
  return pages
}

export function EmployeesPage() {
  const navigate = useNavigate()
  const { employees, sectors, isLoading, isError, refetch } = useEmployees()
  const [filters, setFilters] = useState<EmployeeFilters>(EMPTY_FILTERS)
  const [page, setPage] = useState(1)
  const [createModalOpen, setCreateModalOpen] = useState(false)

  const filtered = useMemo(() => applyFilters(employees, filters), [employees, filters])
  const total = filtered.length
  const pages = pageCount(total, PAGE_SIZE)
  const currentPage = useMemo(() => paginate(filtered, page, PAGE_SIZE), [filtered, page])

  function handleFilter<K extends keyof EmployeeFilters>(key: K, value: EmployeeFilters[K]) {
    setFilters((prev) => ({ ...prev, [key]: value }))
    setPage(1)
  }

  function clearFilters() {
    setFilters(EMPTY_FILTERS)
    setPage(1)
  }

  const hasActiveFilters = filters.search || filters.sectorId || filters.complianceStatus

  if (isError) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center max-w-md">
          <TriangleAlert size={32} className="mx-auto text-error mb-3" />
          <p className="font-medium text-on-surface">Não foi possível carregar os colaboradores</p>
          <p className="text-sm text-on-surface-variant mt-1">
            Verifique se o operis-core está em execução na porta 8082.
          </p>
          <button
            onClick={refetch}
            className="mt-4 inline-flex items-center gap-2 px-4 py-2 bg-primary text-on-primary text-sm font-semibold rounded-lg hover:bg-primary-container transition-colors"
          >
            <RefreshCw size={16} />
            Tentar novamente
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="flex items-end justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-on-surface">Gestão de Colaboradores</h1>
          <p className="text-sm text-on-surface-variant mt-1">
            Gerencie os registros, setores e status de conformidade da equipe.
          </p>
        </div>
        <button
          onClick={() => setCreateModalOpen(true)}
          className="inline-flex items-center gap-2 bg-primary text-on-primary hover:bg-surface-tint px-5 py-2.5 rounded-lg text-sm font-semibold transition-colors shadow-sm"
        >
          <UserPlus size={16} />
          Novo Colaborador
        </button>
      </div>
      <EmployeeFormModal open={createModalOpen} onClose={() => setCreateModalOpen(false)} />

      {/* Filters */}
      <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-5 shadow-sm flex flex-wrap gap-4 items-end">
        {/* Search */}
        <div className="flex-1 min-w-[200px]">
          <label className="block text-xs font-semibold text-on-surface-variant mb-1.5 uppercase tracking-wide">
            Buscar Colaborador
          </label>
          <div className="relative">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-outline" />
            <input
              type="text"
              placeholder="Nome ou CPF"
              value={filters.search}
              onChange={(e) => handleFilter('search', e.target.value)}
              className="w-full pl-9 pr-3 py-2 bg-surface-container-low border border-outline-variant rounded-lg text-sm outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors"
            />
          </div>
        </div>

        {/* Sector */}
        <div className="w-[220px]">
          <label className="block text-xs font-semibold text-on-surface-variant mb-1.5 uppercase tracking-wide">
            Setor
          </label>
          <select
            value={filters.sectorId}
            onChange={(e) => handleFilter('sectorId', e.target.value)}
            className="w-full px-3 py-2 bg-surface-container-low border border-outline-variant rounded-lg text-sm outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors appearance-none"
          >
            <option value="">Todos os Setores</option>
            {sectors.filter((s) => s.active).map((s) => (
              <option key={s.id} value={s.id}>{s.name}</option>
            ))}
          </select>
        </div>

        {/* Compliance status */}
        <div className="w-[220px]">
          <label className="block text-xs font-semibold text-on-surface-variant mb-1.5 uppercase tracking-wide">
            Conformidade
          </label>
          <select
            value={filters.complianceStatus}
            onChange={(e) => handleFilter('complianceStatus', e.target.value as ComplianceStatus | '')}
            className="w-full px-3 py-2 bg-surface-container-low border border-outline-variant rounded-lg text-sm outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors appearance-none"
          >
            <option value="">Todos os Status</option>
            <option value="CONFORME">Conforme</option>
            <option value="NÃO CONFORME">Não Conforme</option>
            <option value="PENDENTE">Pendente</option>
            <option value="SEM DADOS">Sem Dados</option>
          </select>
        </div>

        {/* Clear */}
        <button
          onClick={clearFilters}
          disabled={!hasActiveFilters}
          className="inline-flex items-center gap-2 px-4 py-2 border border-outline-variant text-on-surface-variant hover:bg-surface-container-low rounded-lg text-sm font-medium transition-colors disabled:opacity-40 disabled:cursor-not-allowed h-[38px]"
        >
          <X size={16} />
          Limpar
        </button>
      </div>

      {/* Table */}
      <div className="bg-surface-container-lowest border border-outline-variant rounded-xl shadow-sm overflow-hidden flex flex-col">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[800px]">
            <thead>
              <tr className="bg-surface-container-low border-b border-outline-variant">
                {['Colaborador', 'CPF', 'Setor', 'Cargo', 'Conformidade', ''].map((h) => (
                  <th
                    key={h}
                    className={cn(
                      'py-3 px-5 text-xs font-semibold text-on-surface-variant uppercase tracking-wider',
                      h === '' && 'text-right',
                    )}
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant/40">
              {isLoading ? (
                [...Array(6)].map((_, i) => <EmployeesSkeletonRow key={i} />)
              ) : currentPage.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-14 px-5 text-center text-sm text-on-surface-variant">
                    {hasActiveFilters
                      ? 'Nenhum colaborador corresponde aos filtros aplicados.'
                      : 'Nenhum colaborador cadastrado.'}
                  </td>
                </tr>
              ) : (
                currentPage.map((emp) => {
                  const compliance = COMPLIANCE_CONFIG[emp.complianceStatus]
                  return (
                    <tr key={emp.id} className="hover:bg-primary/5 transition-colors group">
                      {/* Name */}
                      <td className="py-3 px-5">
                        <div className="flex items-center gap-3">
                          <div className={cn(
                            'w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shrink-0',
                            avatarPalette(emp.name),
                          )}>
                            {initials(emp.name)}
                          </div>
                          <span className="text-sm font-medium text-on-surface">{emp.name}</span>
                        </div>
                      </td>

                      {/* CPF */}
                      <td className="py-3 px-5 text-sm text-on-surface-variant font-mono tracking-wide">
                        {maskCpf(emp.cpf)}
                      </td>

                      {/* Sector */}
                      <td className="py-3 px-5 text-sm text-on-surface">{emp.sectorName}</td>

                      {/* Position */}
                      <td className="py-3 px-5 text-sm text-on-surface-variant">{emp.positionName}</td>

                      {/* Compliance badge */}
                      <td className="py-3 px-5">
                        <span className={cn(
                          'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold',
                          compliance.classes,
                        )}>
                          <span className={cn('w-1.5 h-1.5 rounded-full', compliance.dot)} />
                          {compliance.label.toUpperCase()}
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="py-3 px-5 text-right">
                        <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button
                            title="Ver detalhes"
                            onClick={() => navigate(`/employees/${emp.id}`)}
                            className="p-1.5 rounded-lg text-on-surface-variant hover:text-primary hover:bg-surface-container-low transition-colors"
                          >
                            <Eye size={18} />
                          </button>
                          <button
                            title="Editar"
                            className="p-1.5 rounded-lg text-on-surface-variant hover:text-primary hover:bg-surface-container-low transition-colors"
                          >
                            <Pencil size={18} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {!isLoading && total > 0 && (
          <div className="px-5 py-3.5 border-t border-outline-variant/60 bg-surface-container-lowest flex items-center justify-between">
            <p className="text-xs text-on-surface-variant">
              Mostrando{' '}
              <span className="font-semibold text-on-surface">
                {(page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, total)}
              </span>{' '}
              de <span className="font-semibold text-on-surface">{total}</span> colaboradores
            </p>

            <div className="flex items-center gap-1">
              <button
                disabled={page === 1}
                onClick={() => setPage((p) => p - 1)}
                className="p-1.5 rounded-lg border border-outline-variant text-on-surface-variant hover:bg-surface-container-low disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronLeft size={16} />
              </button>

              {buildPageRange(page, pages).map((p, i) =>
                p === '…' ? (
                  <span key={`ellipsis-${i}`} className="px-1 text-on-surface-variant text-sm">…</span>
                ) : (
                  <PaginationButton key={p} page={p} current={page} onClick={setPage} />
                ),
              )}

              <button
                disabled={page === pages}
                onClick={() => setPage((p) => p + 1)}
                className="p-1.5 rounded-lg border border-outline-variant text-on-surface-variant hover:bg-surface-container-low disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
