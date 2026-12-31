import { shortDate } from '@/lib/dates'
import { money } from '@/lib/money'
import { createPdf, sharePdf, themeColor } from '@/lib/pdf'
import { receiptTotal } from '@/lib/receipt'
import { cents } from '@/modules/credits/types'
import type { Sale } from '@/modules/sales/types'
import { deliveredAt, deliveryRows } from './deliveryRows'
import { bookedAt, later, priceRule, totalText, unweighed, type Booking } from './types'

const fileName = (b: Booking) => `reserva-${b.code ?? b.date}.pdf`

/** Lo que se lleva el cliente para recoger su pedido; ya entregada (con su `sale`), lo que se llevó y cómo pagó. */
async function bookingPdf(booking: Booking, sale?: Sale) {
  const { code, customer, phone, forDate, time, advance, method } = booking
  // Al entregar pudo cambiar el peso o el pedido: manda la venta.
  const { lines, total } = sale ?? booking
  const { pdf, autoTable, width, finish } = await createPdf({ format: 'a5' })
  pdf.setFontSize(13).setFont('helvetica', 'bold').text(`Reserva ${code ?? ''}`, 14, 36)
  pdf.setFontSize(10).setFont('helvetica', 'normal')
  pdf.text([`Cliente: ${customer}`, ...(phone ? [`Celular: ${phone}`] : [])], 14, 43)
  pdf.text([`Recoger: ${shortDate(forDate)}`, ...(time ? [`Hora: ${time}`] : [])], width - 14, 43, { align: 'right' })
  const foot = [...(sale?.discount ? [['Rebaja', '', '', `- ${money(sale.discount)}`]] : []), ['Total', '', '', totalText(total, lines)]]
  if (!sale && advance > 0) {
    foot.push([`Adelanto ${method}`, '', '', `- ${money(advance)}`])
    if (!unweighed(lines)) foot.push(['Falta', '', '', money(Math.max(cents(total - advance), 0))])
  }
  autoTable(pdf, {
    startY: 55,
    head: [['Producto', 'Cant.', 'Precio', 'Subtotal']],
    body: lines.map((l) => [l.name, l.quantity ? `${l.quantity} ${l.unit ?? ''}` : later(l.unit), money(l.price), l.quantity ? money(receiptTotal([l])) : '-']),
    foot,
    showFoot: 'lastPage',
    headStyles: { fillColor: themeColor() },
    footStyles: { fillColor: themeColor() },
  })
  const { finalY } = (pdf as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable
  let y = finalY + 8
  if (sale) {
    autoTable(pdf, { startY: finalY + 4, theme: 'plain', body: deliveryRows(booking, sale), columnStyles: { 1: { halign: 'right' } } })
    y = (pdf as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 8
  }
  const signed = sale
    ? [`Reservó: ${booking.seller} · ${bookedAt(booking)}`, `Entregó: ${sale.seller} · ${deliveredAt(sale)}`, `Nota de venta ${sale.number}`]
    : [`Atendido por: ${booking.seller}`, `Anotada: ${bookedAt(booking)}`]
  pdf.setFontSize(9).setTextColor(110).text(sale ? signed : [priceRule(booking), ...signed], 14, y)
  finish()
  return pdf
}

export const downloadBooking = async (booking: Booking, sale?: Sale) => void (await bookingPdf(booking, sale)).save(fileName(booking))

export const shareBooking = async (booking: Booking, sale?: Sale) => sharePdf(await bookingPdf(booking, sale), fileName(booking))
