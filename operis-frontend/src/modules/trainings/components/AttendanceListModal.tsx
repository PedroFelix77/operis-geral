import { useState, useMemo } from 'react'
import { Printer, UserPlus, X, GraduationCap, CalendarDays, Clock } from 'lucide-react'
import { Modal } from '@/components/ui/Modal'
import { formatValidity } from '@/modules/trainings/types/training.types'
import { cn } from '@/lib/utils'
import type { TrainingItem } from '@/modules/trainings/types/training.types'

interface Row {
  id: string
  name: string
  role: string
}

interface Props {
  open: boolean
  onClose: () => void
  training: TrainingItem
}

export function AttendanceListModal({ open, onClose, training }: Props) {
  const today = new Date().toISOString().slice(0, 10)

  const [sessionDate, setSessionDate] = useState(today)
  const [instructor, setInstructor] = useState('')
  const [location, setLocation] = useState('')
  const [rows, setRows] = useState<Row[]>([
    { id: crypto.randomUUID(), name: '', role: '' },
    { id: crypto.randomUUID(), name: '', role: '' },
    { id: crypto.randomUUID(), name: '', role: '' },
  ])
  const [blankRows, setBlankRows] = useState(10)

  const formattedDate = useMemo(() => {
    if (!sessionDate) return '___/___/______'
    return new Date(sessionDate + 'T00:00:00').toLocaleDateString('pt-BR')
  }, [sessionDate])

  const addRow = () => setRows((prev) => [...prev, { id: crypto.randomUUID(), name: '', role: '' }])

  const updateRow = (id: string, field: 'name' | 'role', value: string) =>
    setRows((prev) => prev.map((r) => (r.id === id ? { ...r, [field]: value } : r)))

  const removeRow = (id: string) => setRows((prev) => prev.filter((r) => r.id !== id))

  const handlePrint = () => {
    const companyName = 'Sistema Operis'
    const totalBlank = Math.max(0, blankRows)
    const preFilledRows = rows.filter((r) => r.name.trim())

    const renderRows = (list: { name: string; role: string }[], startN: number) =>
      list.map(
        (r, i) => `
        <tr>
          <td style="width:40px;text-align:center;color:#555;">${startN + i}</td>
          <td>${r.name}</td>
          <td>${r.role}</td>
          <td style="border-bottom:1px solid #999;"></td>
        </tr>`,
      ).join('')

    const blankRowsHtml = Array.from({ length: totalBlank }, (_, i) => `
      <tr>
        <td style="width:40px;text-align:center;color:#555;">${preFilledRows.length + i + 1}</td>
        <td style="border-bottom:1px solid #ccc;"></td>
        <td style="border-bottom:1px solid #ccc;"></td>
        <td style="border-bottom:1px solid #999;"></td>
      </tr>`).join('')

    const html = `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8"/>
  <title>Lista de Presença — ${training.name}</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: Arial, sans-serif; font-size: 11pt; color: #1a1a1a; padding: 24px 32px; }
    .header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #2e7d32; padding-bottom: 12px; margin-bottom: 18px; }
    .brand { font-size: 18pt; font-weight: bold; color: #2e7d32; }
    .brand-sub { font-size: 9pt; color: #555; margin-top: 2px; }
    .doc-title { text-align: right; }
    .doc-title h1 { font-size: 14pt; font-weight: bold; color: #1a1a1a; }
    .doc-title p { font-size: 9pt; color: #666; }
    .info-grid { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 12px; background: #f5f5f5; border: 1px solid #ddd; border-radius: 6px; padding: 12px 16px; margin-bottom: 18px; }
    .info-item label { font-size: 8pt; font-weight: bold; color: #555; text-transform: uppercase; letter-spacing: 0.05em; display: block; margin-bottom: 2px; }
    .info-item span { font-size: 10pt; color: #1a1a1a; }
    .info-item.wide { grid-column: span 2; }
    .info-item.full { grid-column: span 3; }
    h2.section { font-size: 11pt; font-weight: bold; color: #2e7d32; border-bottom: 1px solid #2e7d32; padding-bottom: 4px; margin-bottom: 10px; }
    table { width: 100%; border-collapse: collapse; }
    thead tr { background: #e8f5e9; }
    th { padding: 7px 10px; text-align: left; font-size: 9pt; font-weight: bold; color: #1b5e20; text-transform: uppercase; border: 1px solid #c8e6c9; }
    td { padding: 9px 10px; border: 1px solid #e0e0e0; font-size: 10pt; vertical-align: middle; height: 32px; }
    tr:nth-child(even) { background: #fafafa; }
    .signature-col { width: 200px; }
    .footer { margin-top: 32px; display: grid; grid-template-columns: 1fr 1fr; gap: 40px; }
    .sign-block { border-top: 1px solid #333; padding-top: 6px; font-size: 9pt; color: #555; }
    .mandatory-badge { display: inline-block; background: #fbe9e7; color: #c62828; border: 1px solid #ef9a9a; border-radius: 12px; font-size: 8pt; font-weight: bold; padding: 1px 8px; margin-left: 8px; vertical-align: middle; }
    .watermark { position: fixed; bottom: 12px; right: 16px; font-size: 8pt; color: #bbb; }
    @media print {
      body { padding: 16px; }
      @page { margin: 1.5cm; size: A4; }
    }
  </style>
</head>
<body>
  <div class="header">
    <div>
      <div class="brand">${companyName}</div>
      <div class="brand-sub">Segurança e Saúde do Trabalho</div>
    </div>
    <div class="doc-title">
      <h1>Lista de Presença</h1>
      <p>Documento gerado em ${new Date().toLocaleDateString('pt-BR')} às ${new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}</p>
    </div>
  </div>

  <div class="info-grid">
    <div class="info-item wide">
      <label>Treinamento</label>
      <span>${training.name}${training.mandatory ? '<span class="mandatory-badge">OBRIGATÓRIO</span>' : ''}</span>
    </div>
    <div class="info-item">
      <label>Data</label>
      <span>${formattedDate}</span>
    </div>
    <div class="info-item wide">
      <label>Instrutor / Facilitador</label>
      <span>${instructor || '______________________________________'}</span>
    </div>
    <div class="info-item">
      <label>Local</label>
      <span>${location || '________________________'}</span>
    </div>
    <div class="info-item">
      <label>Carga Horária</label>
      <span>${training.workload != null ? `${training.workload} horas` : 'Não informada'}</span>
    </div>
    <div class="info-item">
      <label>Validade do Certificado</label>
      <span>${formatValidity(training.validityDays)}</span>
    </div>
    ${training.description ? `<div class="info-item full"><label>Descrição</label><span>${training.description}</span></div>` : ''}
  </div>

  <h2 class="section">Participantes</h2>
  <table>
    <thead>
      <tr>
        <th style="width:40px">#</th>
        <th>Nome Completo</th>
        <th style="width:160px">Cargo / Função</th>
        <th class="signature-col">Assinatura</th>
      </tr>
    </thead>
    <tbody>
      ${renderRows(preFilledRows, 1)}
      ${blankRowsHtml}
    </tbody>
  </table>

  <div class="footer">
    <div class="sign-block">
      Assinatura do Instrutor / Facilitador<br/>
      <span style="font-size:8pt;color:#999;">${instructor || 'Nome: ___________________________________'}</span>
    </div>
    <div class="sign-block">
      Responsável pela Segurança do Trabalho<br/>
      <span style="font-size:8pt;color:#999;">Nome: ___________________________________</span>
    </div>
  </div>
  <div class="watermark">${companyName} — Lista de Presença gerada automaticamente</div>
  <script>window.onload = () => { window.print(); }</script>
</body>
</html>`

    const win = window.open('', '_blank', 'width=900,height=700')
    if (win) {
      win.document.write(html)
      win.document.close()
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Lista de Presença"
      subtitle={`Configure e gere a lista para "${training.name}"`}
      maxWidth="max-w-2xl"
      footer={
        <>
          <button
            type="button" onClick={onClose}
            className="px-4 py-2 rounded-lg border border-outline-variant text-on-surface-variant text-label-md font-label-md hover:bg-surface-container transition-colors"
          >
            Fechar
          </button>
          <button
            onClick={handlePrint}
            className="flex items-center gap-2 px-5 py-2 rounded-lg bg-tertiary text-on-tertiary text-label-md font-label-md hover:opacity-90 transition-opacity shadow-sm"
          >
            <Printer size={16} /> Gerar PDF / Imprimir
          </button>
        </>
      }
    >
      <div className="space-y-5">
        {/* Training summary */}
        <div className="bg-surface-container-low rounded-xl p-4 flex flex-wrap gap-4 text-label-sm font-label-sm text-on-surface-variant border border-surface-variant">
          <div className="flex items-center gap-1.5">
            <GraduationCap size={14} className="text-primary" />
            <span className="font-semibold text-on-surface">{training.name}</span>
          </div>
          {training.workload && (
            <div className="flex items-center gap-1.5">
              <Clock size={13} /> {training.workload}h
            </div>
          )}
          <div className="flex items-center gap-1.5">
            <CalendarDays size={13} /> Validade: {formatValidity(training.validityDays)}
          </div>
          {training.mandatory && (
            <span className="bg-error/10 text-error border border-error/20 px-2 py-0.5 rounded-full">Obrigatório</span>
          )}
        </div>

        {/* Session info */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-label-md font-label-md text-on-surface mb-1.5">Data da Sessão</label>
            <input
              type="date"
              value={sessionDate}
              onChange={(e) => setSessionDate(e.target.value)}
              className="w-full h-10 px-3 rounded-lg border border-outline-variant text-body-md text-on-surface bg-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
            />
          </div>
          <div>
            <label className="block text-label-md font-label-md text-on-surface mb-1.5">Instrutor</label>
            <input
              type="text"
              value={instructor}
              onChange={(e) => setInstructor(e.target.value)}
              placeholder="Nome do instrutor"
              className="w-full h-10 px-3 rounded-lg border border-outline-variant text-body-md text-on-surface bg-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
            />
          </div>
          <div>
            <label className="block text-label-md font-label-md text-on-surface mb-1.5">Local</label>
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="Ex: Sala de treinamentos"
              className="w-full h-10 px-3 rounded-lg border border-outline-variant text-body-md text-on-surface bg-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
            />
          </div>
        </div>

        {/* Pre-filled participants */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="text-label-md font-label-md text-on-surface">
              Participantes pré-preenchidos
              <span className="text-on-surface-variant font-normal ml-1">(opcional)</span>
            </label>
            <button
              type="button"
              onClick={addRow}
              className="flex items-center gap-1.5 text-primary text-label-md font-label-md hover:underline"
            >
              <UserPlus size={14} /> Adicionar
            </button>
          </div>

          <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
            {rows.map((row, i) => (
              <div key={row.id} className="flex items-center gap-2">
                <span className="text-label-sm font-label-sm text-on-surface-variant w-5 text-right shrink-0">{i + 1}</span>
                <input
                  type="text"
                  value={row.name}
                  onChange={(e) => updateRow(row.id, 'name', e.target.value)}
                  placeholder="Nome completo"
                  className="flex-1 h-9 px-3 rounded-lg border border-outline-variant text-body-md text-on-surface bg-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                />
                <input
                  type="text"
                  value={row.role}
                  onChange={(e) => updateRow(row.id, 'role', e.target.value)}
                  placeholder="Cargo"
                  className="w-36 h-9 px-3 rounded-lg border border-outline-variant text-body-md text-on-surface bg-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                />
                <button
                  type="button"
                  onClick={() => removeRow(row.id)}
                  className="text-on-surface-variant hover:text-error p-1 rounded transition-colors"
                >
                  <X size={16} />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Blank rows */}
        <div className="flex items-center gap-4 bg-surface-container-low rounded-xl p-4 border border-surface-variant">
          <div className="flex-1">
            <p className="text-label-md font-label-md text-on-surface">Linhas em branco para assinatura</p>
            <p className="text-label-sm font-label-sm text-on-surface-variant mt-0.5">
              Espaços adicionais para participantes não pré-cadastrados assinarem na folha
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setBlankRows(Math.max(0, blankRows - 1))}
              className="w-7 h-7 rounded-lg border border-outline-variant text-on-surface-variant hover:bg-surface-container flex items-center justify-center transition-colors font-bold"
            >
              −
            </button>
            <span className={cn(
              'w-10 text-center text-body-md font-body-md font-semibold text-on-surface',
            )}>
              {blankRows}
            </span>
            <button
              type="button"
              onClick={() => setBlankRows(blankRows + 1)}
              className="w-7 h-7 rounded-lg border border-outline-variant text-on-surface-variant hover:bg-surface-container flex items-center justify-center transition-colors font-bold"
            >
              +
            </button>
          </div>
        </div>

        <p className="text-label-sm font-label-sm text-on-surface-variant flex items-center gap-1.5">
          <Printer size={13} className="text-tertiary" />
          O documento será aberto em uma nova aba no formato A4, pronto para impressão ou salvar como PDF pelo navegador.
        </p>
      </div>
    </Modal>
  )
}
