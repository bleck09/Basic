// Comprobante global: sirve para ventas, pedidos, cobros...
import { shortDate } from './dates'
import { money } from './money'
import { createPdf, themeColor } from './pdf'

export interface ReceiptLine {
  name: string
  quantity: number
  price: number
  /** Producto vendido, para mover el inventario. */
  productId?: string
  /** 'kg' o 'unidad'. */
  unit?: string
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
  qr?: number
  change?: number
  lines: ReceiptLine[]
}

/** Datos del cobro que se muestran en pantalla y en el PDF. */
export function paymentRows({ payment, cash, qr, change }: Receipt): [string, string][] {
  const rows: [string, string][] = []
  if (payment === 'Mixto' && qr) rows.push(['QR', money(qr)])
  if (cash) rows.push(['Efectivo recibido', money(cash)], ['Cambio', money(change ?? 0)])
  return rows
}

/** Cada línea se redondea a centavos, para que el total cuadre con lo que se ve. */
export const receiptTotal = (lines: ReceiptLine[]) => lines.reduce((total, line) => total + Math.round(line.quantity * line.price * 100), 0) / 100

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
    foot: [['Total', '', '', money(receiptTotal(receipt.lines))]],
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

const toFile = (receipt: Receipt, parts: BlobPart[]) => new File(parts, `nota-de-venta-${receipt.number}.pdf`, { type: 'application/pdf' })

/** Si el navegador puede enviar archivos a otras apps (WhatsApp, correo...). */
export const canShareReceipt = () => !!navigator.canShare?.({ files: [new File([''], 'a.pdf', { type: 'application/pdf' })] })

export async function shareReceipt(receipt: Receipt) {
  const pdf = await receiptPdf(receipt)
  try {
    await navigator.share({ files: [toFile(receipt, [pdf.output('blob')])] })
  } catch (error) {
    // Cerrar el menú de compartir no es un fallo.
    if ((error as Error).name !== 'AbortError') throw error
  }
}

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
