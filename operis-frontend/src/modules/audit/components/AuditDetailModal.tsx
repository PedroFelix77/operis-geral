import { Modal } from '@/components/ui/Modal'
import { cn } from '@/lib/utils'
import {
  ACTION_CONFIG, classifyAction, entityLabel,
} from '@/modules/audit/types/audit.types'
import type { AuditLogItem } from '@/modules/audit/types/audit.types'

interface Props {
  open: boolean
  onClose: () => void
  log: AuditLogItem | null
}

function Field({ label, value, mono }: { label: string; value: React.ReactNode; mono?: boolean }) {
  return (
    <div>
      <p className="text-label-sm font-label-sm text-on-surface-variant uppercase tracking-wider mb-0.5">{label}</p>
      <p className={cn('text-body-md font-body-md text-on-surface break-all', mono && 'font-mono text-sm')}>
        {value ?? <span className="text-outline italic">—</span>}
      </p>
    </div>
  )
}

export function AuditDetailModal({ open, onClose, log }: Props) {
  if (!log) return null
  const kind = classifyAction(log)
  const cfg = ACTION_CONFIG[kind]
  const occurred = log.occurredAt ? new Date(log.occurredAt) : null

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Detalhes do Registro"
      subtitle={`${entityLabel(log.entity)} · ${log.topic}`}
      maxWidth="max-w-2xl"
      footer={
        <button
          onClick={onClose}
          className="px-5 py-2 rounded-lg bg-primary text-on-primary text-label-md font-label-md hover:bg-surface-tint transition-colors"
        >
          Fechar
        </button>
      }
    >
      <div className="space-y-5">
        {/* Event badge + timestamp */}
        <div className="flex items-center justify-between flex-wrap gap-2">
          <span className={cn('inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-label-md font-label-md', cfg.classes)}>
            <span className={cn('w-1.5 h-1.5 rounded-full', cfg.dot)} />
            {cfg.label} · {log.eventType}
          </span>
          {occurred && (
            <span className="text-label-sm font-label-sm text-on-surface-variant">
              {occurred.toLocaleString('pt-BR')}
            </span>
          )}
        </div>

        {/* Grid of fields */}
        <div className="grid grid-cols-2 gap-4 bg-surface-container-low rounded-xl p-4 border border-surface-variant">
          <Field label="Origem" value={log.source} />
          <Field label="Entidade" value={entityLabel(log.entity)} />
          <Field label="Ação" value={log.action} />
          <Field label="ID da Entidade" value={log.entityId} mono />
          <Field label="Usuário" value={log.email} />
          <Field label="Perfil" value={log.profile} />
          <Field label="ID do Usuário" value={log.userId} mono />
          <Field label="IP de Origem" value={log.ipAddress} mono />
        </div>

        {/* Payload */}
        <div>
          <p className="text-label-md font-label-md text-on-surface mb-2">Payload do Evento</p>
          <pre className="bg-inverse-surface text-inverse-on-surface rounded-xl p-4 text-sm font-mono overflow-x-auto max-h-72 overflow-y-auto">
            {JSON.stringify(log.payload ?? {}, null, 2)}
          </pre>
        </div>
      </div>
    </Modal>
  )
}
