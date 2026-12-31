// Comprobante global: sirve para ventas, pedidos, cobros...
import { shortDate } from './dates'
import { money } from './money'
import { createPdf, sharePdf, themeColor } from './pdf'

export interface ReceiptLine {
  name: string
  quantity: number
  price: number
  /** Producto vendido, para mover el inventario. */
  productId?: string
  /** 'kg' o 'unidad'. */
  unit?: string
  /** Precio normal, si a este cliente se le cobró menos. */
  list?: number
  /** Lo que se cobró por la línea (redondeado); sin él es cantidad × precio. */
  total?: number
  /** Lo que se le perdonó en esta línea al cambiar el monto. */
  off?: number
}

export interface Receipt {
  number: string
  /** AAAA-MM-DD */
  date: string
  customer: string
  seller: string
  payment: string
  /** NIT o CI del comprador. */
  document?: string
  cash?: number
  /** En una venta fiada, lo que dejó pagado. */
  paid?: number
  qr?: number
  change?: number
  lines: ReceiptLine[]
  /** Rebaja en Bs sobre el total. */
  discount?: number
  /** Lo que ya había dejado al reservar. */
  advance?: number
  /** Lo que pasó antes del cobro (reserva, adelanto...). No se guarda: se arma al mostrarlo. */
  history?: [string, string][]
}

/** Datos del cobro que se muestran en pantalla y en el PDF. */
export function paymentRows(receipt: Receipt): [string, string][] {
  const { payment, cash, qr, change, paid = 0, advance = 0, history } = receipt
  if (payment === 'Fiado')
    return [
      ...(history ?? []),
      ['Pagó ahora', money(paid)],
      ['Queda debiendo', money(amountDue(receipt) - paid)],
    ]
  const rows: [string, string][] = [...(history ?? (advance ? [['Adelanto', money(advance)] as [string, string]] : []))]
  if (payment === 'Mixto' && qr) rows.push(['QR', money(qr)])
  if (cash) rows.push(['Efectivo recibido', money(cash)], ['Cambio', money(change ?? 0)])
  return rows
}

/** Cada línea se redondea a centavos, para que el total cuadre con lo que se ve. */
export const receiptTotal = (lines: ReceiptLine[]) => lines.reduce((sum, line) => sum + Math.round((line.total ?? line.quantity * line.price) * 100), 0) / 100

/** Lo que se cobra: la suma de las líneas menos la rebaja. */
export const amountDue = ({ lines, discount = 0 }: Pick<Receipt, 'lines' | 'discount'>) => Math.round((receiptTotal(lines) - discount) * 100) / 100

async function receiptPdf(receipt: Receipt) {
  const { pdf, autoTable, width, finish } = await createPdf({ format: 'a5' })
  pdf.setFontSize(13).setFont('helvetica', 'bold').text(`Nota de venta ${receipt.number}`, 14, 36)
  pdf.setFontSize(10).setFont('helvetica', 'normal')
  pdf.text([`Cliente: ${receipt.customer}`, `Vendedor: ${receipt.seller}`, ...(receipt.document ? [`NIT/CI: ${receipt.document}`] : [])], 14, 43)
  pdf.text([shortDate(receipt.date), `Pago: ${receipt.payment}`], width - 14, 43, { align: 'right' })
  autoTable(pdf, {
    startY: 58,
    head: [['Producto', 'Cant.', 'Precio', 'Subtotal']],
    body: receipt.lines.map((l) => [l.name, `${l.quantity} ${l.unit ?? ''}`, money(l.price), money(receiptTotal([l]))]),
    foot: [...(receipt.discount ? [['Rebaja', '', '', `- ${money(receipt.discount)}`]] : []), ['Total', '', '', money(amountDue(receipt))]],
    showFoot: 'lastPage',
    headStyles: { fillColor: themeColor() },
    footStyles: { fillColor: themeColor() },
  })
  const rows = paymentRows(receipt)
  if (rows.length) {
    const { finalY } = (pdf as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable
    autoTable(pdf, { startY: finalY + 4, theme: 'plain', body: rows, columnStyles: { 1: { halign: 'right' } } })
  }
  finish()
  return pdf
}

export async function downloadReceipt(receipt: Receipt) {
  const pdf = await receiptPdf(receipt)
  pdf.save(`nota-de-venta-${receipt.number}.pdf`)
}

/** Si el navegador puede enviar archivos a otras apps (WhatsApp, correo...). */
export const canShareReceipt = () => !!navigator.canShare?.({ files: [new File([''], 'a.pdf', { type: 'application/pdf' })] })

export const shareReceipt = async (receipt: Receipt) => sharePdf(await receiptPdf(receipt), `nota-de-venta-${receipt.number}.pdf`)

/** Abre el diálogo de impresión sin salir de la página. */
export async function printReceipt(receipt: Receipt) {
  const pdf = await receiptPdf(receipt)
  document.getElementById('print-frame')?.remove()
  const frame = document.createElement('iframe')
  frame.id = 'print-frame'
  frame.hidden = true
  frame.src = URL.createObjectURL(pdf.output('blob'))
  frame.onload = () => frame.contentWindow?.print()
  document.body.append(frame)
}
