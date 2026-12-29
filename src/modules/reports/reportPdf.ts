import type { jsPDF } from 'jspdf'
import { shortDate, toISO } from '@/lib/dates'
import { money } from '@/lib/money'
import { createPdf, themeColor } from '@/lib/pdf'
import type { DayReport } from './dayReport'

export interface ReportData {
  from: string
  to: string
  summary: [string, string][]
  /** Ventas de cada día, para las columnas. */
  daily: { label: string; value: number }[]
  payments: { label: string; value: number }[]
  sold: { name: string; detail: string; total: number }[]
  bought: { name: string; detail: string; total: number }[]
  tables: { title: string; head: string[]; body: string[][] }[]
  /** Solo para "día por día". */
  days?: DayReport[]
}

export type ReportKind = 'all' | 'charts' | 'tables' | 'days'

const MARGIN = 14

/** Reporte del periodo en PDF: resumen y, según se elija, gráficos, tablas o ambos. */
export async function downloadReport(data: ReportData, kind: ReportKind) {
  const { pdf, autoTable, width, finish } = await createPdf()
  const color = themeColor()
  const height = pdf.internal.pageSize.getHeight()
  const inner = width - MARGIN * 2
  let y = 36

  /** Pasa de hoja si lo que sigue no entra. */
  const room = (needed: number) => {
    if (y + needed <= height - MARGIN) return
    pdf.addPage()
    y = MARGIN + 4
  }
  const heading = (text: string, needed: number) => {
    room(needed + 8)
    pdf.setFont('helvetica', 'bold').setFontSize(12).setTextColor(color).text(text, MARGIN, y)
    pdf.setFont('helvetica', 'normal').setTextColor(0)
    y += 5
  }
  const table = (head: string[] | null, body: string[][]) => {
    autoTable(pdf, {
      startY: y,
      margin: { left: MARGIN, right: MARGIN },
      head: head ? [head] : undefined,
      // Fechas y montos no se parten en dos renglones.
      body: body.map((row) => row.map((cell) => (cell.length <= 16 ? cell.replace(/ /g, '\u00a0') : cell))),
      styles: { fontSize: 8 },
      headStyles: { fillColor: color },
    })
    y = (pdf as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 9
  }

  const period = !data.from ? 'Todas las fechas' : data.from === data.to ? `Fecha: ${shortDate(data.from)}` : `Desde el ${shortDate(data.from)} hasta el ${shortDate(data.to)}`
  pdf.setFont('helvetica', 'bold').setFontSize(16).text('Reporte', MARGIN, y)
  pdf.setFont('helvetica', 'normal').setFontSize(9).setTextColor(110).text(period, width - MARGIN, y, { align: 'right' })
  pdf.setTextColor(0)
  y += 5
  table(null, data.summary)

  /** Franja de color con un texto a la izquierda y, si hace falta, otro a la derecha. */
  const band = (text: string, right: string, fill: string, ink: string) => {
    pdf.setFillColor(fill).roundedRect(MARGIN, y - 4, inner, 9, 1.5, 1.5, 'F')
    pdf.setFont('helvetica', 'bold').setFontSize(10).setTextColor(ink)
    pdf.text(text, MARGIN + 3, y + 2)
    if (right) pdf.text(right, width - MARGIN - 3, y + 2, { align: 'right' })
    pdf.setFont('helvetica', 'normal').setTextColor(0)
    y += 8
  }

  for (const day of data.days ?? []) {
    if (day.quiet) {
      room(14)
      band(day.title, '', '#ececec', '#666666')
      y += 6
      continue
    }
    // El título no se queda solo al final de una hoja.
    room(85)
    band(day.title, day.total, color, '#ffffff')
    table(null, day.info)
    y -= 6
    if (day.sales.length) table(['Hora', 'Qué se vendió', 'Cliente', 'Pago', 'Total', 'Atendió'], day.sales)
    else y += 6
    if (day.purchases.length) {
      y -= 4
      table(['Compra a', 'Qué entró', 'Pagado'], day.purchases)
    }
  }

  if (kind === 'all' || kind === 'charts') {
    if (data.daily.length) {
      heading('Ventas por día', 62)
      columns(pdf, data.daily, color, y, inner)
      y += 64
    }
    const lists = [
      ['Forma de pago', data.payments.map((p) => ({ name: p.label, detail: '', total: p.value }))],
      ['Lo más vendido', data.sold.slice(0, 10)],
      ['En qué gastas más', data.bought.slice(0, 10)],
    ] as const
    for (const [title, items] of lists) {
      if (!items.length) continue
      heading(title, items.length * 8)
      bars(pdf, items, color, y, width)
      y += items.length * 8 + 7
    }
  }

  if (kind === 'all' || kind === 'tables') {
    for (const t of data.tables) {
      if (!t.body.length) continue
      heading(t.title, 24)
      table(t.head, t.body)
    }
  }

  finish()
  pdf.save(`reporte-${toISO(new Date())}.pdf`)
}

/** Columnas verticales con líneas de guía. */
function columns(pdf: jsPDF, days: ReportData['daily'], color: string, top: number, inner: number) {
  const left = MARGIN + 16
  const space = inner - 16
  const tall = 45
  const max = Math.max(...days.map((d) => d.value), 1)
  pdf.setFontSize(7).setTextColor(110).setDrawColor(225)
  for (let i = 0; i <= 4; i++) {
    const at = top + 5 + tall - (tall * i) / 4
    pdf.line(left, at, left + space, at)
    pdf.text(String(Math.round((max * i) / 4)), left - 2, at + 1, { align: 'right' })
  }
  const slot = space / days.length
  const bar = Math.min(slot * 0.65, 12)
  days.forEach((day, i) => {
    const x = left + slot * i + (slot - bar) / 2
    const size = (tall * day.value) / max
    // Escribir texto cambia el relleno: se pone antes de cada barra.
    pdf.setFillColor(color)
    if (size > 0) pdf.rect(x, top + 5 + tall - size, bar, size, 'F')
    pdf.text(day.label, x + bar / 2, top + 5 + tall + 4, { align: 'center' })
    // Con pocos días se escribe también el monto de cada uno.
    if (days.length <= 12 && day.value > 0) pdf.text(money(day.value), x + bar / 2, top + 3 + tall - size, { align: 'center' })
  })
  pdf.setTextColor(0)
}

/** Barras horizontales: nombre, barra y monto, con su parte del total. */
function bars(pdf: jsPDF, items: readonly { name: string; detail: string; total: number }[], color: string, top: number, width: number) {
  const left = MARGIN + 58
  const space = width - MARGIN - left - 40
  const max = Math.max(...items.map((i) => i.total), 1)
  const all = items.reduce((sum, i) => sum + i.total, 0)
  pdf.setFontSize(8)
  items.forEach((item, i) => {
    const at = top + i * 8
    pdf.text(pdf.splitTextToSize(item.name, 56)[0], MARGIN, at + 4)
    const size = Math.max((space * item.total) / max, 0.5)
    pdf.setFillColor(color)
    pdf.rect(left, at + 0.5, size, 5, 'F')
    const note = item.detail || `${Math.round((item.total * 100) / (all || 1))}%`
    pdf.text(`${money(item.total)} · ${note}`, left + size + 2, at + 4)
  })
}
