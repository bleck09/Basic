import { shortDate, toISO } from './dates'
import { createPdf, themeColor } from './pdf'

export interface TableData {
  title: string
  headers: string[]
  rows: string[][]
}

const fileName = (title: string, extension: string) =>
  `${title.toLowerCase().replace(/[^\p{L}\d]+/gu, '-')}-${toISO(new Date())}.${extension}`

// Las librerías se descargan solo cuando alguien exporta.

export async function exportExcel({ title, headers, rows }: TableData) {
  const { default: writeXlsxFile } = await import('write-excel-file/browser')
  const color = themeColor()
  // Todo se guarda como texto: un valor que empiece con "=" no se ejecuta como fórmula.
  const data = [
    headers.map((value) => ({ value, type: String, fontWeight: 'bold' as const, backgroundColor: color, textColor: '#ffffff' })),
    ...rows.map((row) => row.map((value) => ({ value, type: String }))),
  ]
  const columns = headers.map((header, i) => ({ width: Math.min(Math.max(header.length, ...rows.map((r) => r[i].length)) + 2, 60) }))
  await writeXlsxFile(data, { columns }).toFile(fileName(title, 'xlsx'))
}

export async function exportPdf({ title, headers, rows }: TableData) {
  const { pdf, autoTable, width, finish } = await createPdf({ orientation: headers.length > 4 ? 'landscape' : 'portrait' })
  pdf.setFontSize(16).text(title, 14, 36)
  pdf.setFontSize(9).setTextColor(110).text(shortDate(toISO(new Date())), width - 14, 36, { align: 'right' })
  autoTable(pdf, { head: [headers], body: rows, startY: 41, headStyles: { fillColor: themeColor() } })
  finish()
  pdf.save(fileName(title, 'pdf'))
}
