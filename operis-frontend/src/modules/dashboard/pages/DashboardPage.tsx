import { Loader2, Users, ShieldCheck, TriangleAlert, Package, RefreshCw } from 'lucide-react'
import { StatCard } from '@/components/ui/StatCard'
import { Badge } from '@/components/ui/Badge'
import { useDashboard } from '@/modules/dashboard/hooks/useDashboard'
import {
  alertSeverityClass,
  formatDate,
  formatNumber,
  formatPercent,
  incidentStatusVariant,
  mapRiskToChart,
  mapSectorsToBars,
} from '@/modules/dashboard/utils/dashboard.utils'

function DashboardSkeleton() {
  return (
    <div className="flex items-center justify-center min-h-[400px]">
      <div className="flex flex-col items-center gap-3 text-on-surface-variant">
        <Loader2 size={32} className="animate-spin text-primary" />
        <p className="text-sm">Carregando métricas...</p>
      </div>
    </div>
  )
}

function DashboardError({ onRetry }: { onRetry: () => void }) {
  return (
    <div className="flex items-center justify-center min-h-[400px]">
      <div className="text-center max-w-md">
        <TriangleAlert size={32} className="mx-auto text-error mb-3" />
        <p className="text-on-surface font-medium">Não foi possível carregar o dashboard</p>
        <p className="text-sm text-on-surface-variant mt-1">
          Verifique se o serviço operis-dashboard está em execução na porta 8084.
        </p>
        <button
          onClick={onRetry}
          className="mt-4 inline-flex items-center gap-2 px-4 py-2 bg-primary text-on-primary text-sm font-semibold rounded-lg hover:bg-primary-container transition-colors"
        >
          <RefreshCw size={16} />
          Tentar novamente
        </button>
      </div>
    </div>
  )
}

export function DashboardPage() {
  const { summary, sectors, risks, alerts, incidents, isLoading, isError, refetch } = useDashboard()

  if (isLoading) {
    return <DashboardSkeleton />
  }

  if (isError) {
    return <DashboardError onRetry={refetch} />
  }

  const sectorBars = mapSectorsToBars(sectors)
  const riskChart = risks ? mapRiskToChart(risks) : null

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="font-display text-2xl font-bold text-on-surface">Visão Geral</h2>
          <p className="text-on-surface-variant mt-1 text-sm">Resumo das métricas de segurança ocupacional</p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={() => refetch()}
            className="px-4 py-2 border border-outline-variant rounded-lg text-sm font-medium text-on-surface-variant hover:bg-surface-container-low transition-colors flex items-center gap-2"
          >
            <RefreshCw size={16} />
            Atualizar
          </button>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-6 mb-6">
        <StatCard
          title="Total Colaboradores"
          value={formatNumber(summary?.totalEmployees ?? 0)}
          icon={<Users size={22} className="text-tertiary" />}
          iconBg="bg-tertiary/10"
        />
        <StatCard
          title="Conformidade Geral"
          value={formatPercent(summary?.overallCompliance ?? 0)}
          icon={<ShieldCheck size={22} className="text-primary" />}
          iconBg="bg-primary/10"
        />
        <StatCard
          title="Incidentes no Mês"
          value={String(summary?.incidentsThisMonth ?? 0).padStart(2, '0')}
          icon={<TriangleAlert size={22} className="text-secondary" />}
          iconBg="bg-secondary-container/40"
          accent
        />
        <StatCard
          title="EPIs Vencendo"
          value={formatNumber(summary?.expiringEpis ?? 0)}
          icon={<Package size={22} className="text-secondary" />}
          iconBg="bg-secondary-container/40"
          badge={(summary?.expiringEpis ?? 0) > 0 ? 'Atenção' : undefined}
          badgeColor="text-secondary bg-secondary-container/40"
        />
      </div>

      <div className="grid grid-cols-12 gap-6">
        <div className="col-span-8 flex flex-col gap-6">
          <div className="bg-surface-container-lowest border border-outline-variant rounded-xl shadow-sm p-6">
            <div className="flex justify-between items-center mb-6 pb-4 border-b border-outline-variant/50">
              <h3 className="font-display text-base font-semibold text-on-surface">Conformidade por Setor</h3>
            </div>
            {sectorBars.length === 0 ? (
              <p className="text-sm text-on-surface-variant text-center py-12">
                Nenhum dado de conformidade. Execute o recálculo no backend para popular os indicadores.
              </p>
            ) : (
              <div className="flex items-end justify-between px-4 pb-8 pt-4 min-h-[220px] relative gap-2">
                <div className="absolute inset-0 flex flex-col justify-between pb-8 pointer-events-none">
                  {[...Array(4)].map((_, i) => (
                    <div key={i} className="w-full border-b border-outline-variant/30" />
                  ))}
                </div>
                {sectorBars.map((bar) => (
                  <div key={bar.key} className="relative z-10 flex flex-col items-center gap-2 flex-1 min-w-0">
                    <div className="w-10 bg-surface-container-low rounded-t-md relative" style={{ height: '160px' }}>
                      <div
                        className={`absolute bottom-0 w-full rounded-t-md transition-all duration-500 ${bar.color}`}
                        style={{ height: `${bar.value}%` }}
                      />
                    </div>
                    <span className="text-xs text-on-surface-variant truncate max-w-full" title={bar.fullName}>
                      {bar.label}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-surface-container-lowest border border-outline-variant rounded-xl shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b border-outline-variant/50 flex justify-between items-center bg-surface-container-low">
              <h3 className="font-display text-base font-semibold text-on-surface">Últimos incidentes</h3>
              <span className="text-sm text-on-surface-variant">{incidents.length} registros</span>
            </div>
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-outline-variant/50">
                  {['Título', 'Setor', 'Data', 'Status', ''].map((h) => (
                    <th key={h} className="py-3 px-6 text-xs font-semibold text-on-surface-variant uppercase tracking-wider">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant/30">
                {incidents.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-8 px-6 text-sm text-on-surface-variant text-center">
                      Nenhum incidente registrado.
                    </td>
                  </tr>
                ) : (
                  incidents.map((inc) => (
                    <tr key={inc.id} className="hover:bg-primary/5 transition-colors">
                      <td className="py-3 px-6 text-sm font-medium text-on-surface">{inc.title}</td>
                      <td className="py-3 px-6 text-sm text-on-surface-variant">{inc.sectorName}</td>
                      <td className="py-3 px-6 text-sm text-outline">{formatDate(inc.occurrenceDate)}</td>
                      <td className="py-3 px-6">
                        <Badge label={inc.status} variant={incidentStatusVariant(inc.status)} />
                      </td>
                      <td className="py-3 px-6 text-center">
                        <button className="text-outline hover:text-primary transition-colors text-xs font-medium">
                          Ver
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="col-span-4 flex flex-col gap-6">
          <div className="bg-surface-container-lowest border border-outline-variant rounded-xl shadow-sm p-6">
            <div className="flex justify-between items-center mb-6 pb-4 border-b border-outline-variant/50">
              <h3 className="font-display text-base font-semibold text-on-surface">Distribuição de Risco</h3>
            </div>
            <div className="flex flex-col items-center py-4">
              <div
                className="w-40 h-40 rounded-full relative mb-6 shadow-inner transition-all duration-500"
                style={{ background: riskChart?.gradient }}
              >
                <div className="absolute inset-0 m-auto w-24 h-24 bg-surface-container-lowest rounded-full flex flex-col items-center justify-center shadow-sm">
                  <span className="font-display text-xl font-bold text-on-surface">
                    {formatNumber(riskChart?.totalEvaluated ?? 0)}
                  </span>
                  <span className="text-xs text-on-surface-variant">Avaliadas</span>
                </div>
              </div>
              <div className="w-full space-y-2.5">
                {(riskChart?.items ?? []).map((item) => (
                  <div key={item.label} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className={`w-3 h-3 rounded-full ${item.color}`} />
                      <span className="text-sm text-on-surface-variant">{item.label}</span>
                    </div>
                    <span className="text-sm font-bold text-on-surface">
                      {formatPercent(item.value)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="bg-surface-container-lowest border border-outline-variant rounded-xl shadow-sm p-6 flex-1">
            <div className="flex items-center gap-2 mb-4 pb-4 border-b border-outline-variant/50">
              <TriangleAlert size={18} className="text-error" />
              <h3 className="font-display text-base font-semibold text-on-surface">Alertas</h3>
              {alerts.length > 0 && (
                <span className="ml-auto text-xs font-semibold bg-error-container text-on-error-container px-2 py-0.5 rounded-full">
                  {alerts.length}
                </span>
              )}
            </div>
            <div className="space-y-3">
              {alerts.length === 0 ? (
                <p className="text-sm text-on-surface-variant text-center py-6">
                  Nenhum alerta de conformidade no momento.
                </p>
              ) : (
                alerts.map((alert) => (
                  <div
                    key={alert.employeeId}
                    className="flex items-start gap-3 p-3 rounded-lg bg-surface-container-low border border-outline-variant/50"
                  >
                    <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center shrink-0">
                      <span className="text-on-primary text-xs font-bold">
                        {alert.employeeName.charAt(0)}
                      </span>
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-on-surface">{alert.employeeName}</p>
                      <p className={`text-xs mt-0.5 ${alertSeverityClass(alert.severity)}`}>
                        {alert.message}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
