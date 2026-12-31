// Base de todos los PDF: logo, nombre y marca de agua salen de appConfig.
import type { jsPDF } from 'jspdf'
import { appConfig } from '@/config/app'

/** Un logo convertido a PNG (el PDF no admite SVG ni WebP), con su proporción. */
async function logoImage(src: string) {
  const image = new Image()
  image.src = src
  await image.decode()
  const canvas = document.createElement('canvas')
  canvas.width = 600
  canvas.height = Math.round((600 * (image.naturalHeight || 1)) / (image.naturalWidth || 1))
  canvas.getContext('2d')!.drawImage(image, 0, 0, canvas.width, canvas.height)
  return { data: canvas.toDataURL('image/png'), ratio: canvas.height / canvas.width }
}

/** Color principal actual del tema, en formato #rrggbb. */
export function themeColor() {
  const probe = document.createElement('i')
  probe.style.color = 'var(--color-primary)'
  document.body.append(probe)
  const context = document.createElement('canvas').getContext('2d')!
  context.fillStyle = getComputedStyle(probe).color
  context.fillRect(0, 0, 1, 1)
  probe.remove()
  const [r, g, b] = context.getImageData(0, 0, 1, 1).data
  return `#${[r, g, b].map((n) => n.toString(16).padStart(2, '0')).join('')}`
}

/** Abre el menú de compartir del aparato (WhatsApp, correo...) con el PDF. */
export async function sharePdf(pdf: jsPDF, name: string) {
  try {
    await navigator.share({ files: [new File([pdf.output('blob')], name, { type: 'application/pdf' })] })
  } catch (error) {
    // Cerrar el menú de compartir no es un fallo.
    if ((error as Error).name !== 'AbortError') throw error
  }
}

/** Crea el documento (las librerías se descargan solo al usarlas). */
export async function createPdf(options: { orientation?: 'portrait' | 'landscape'; format?: 'a4' | 'a5' } = {}) {
  const [{ jsPDF, GState }, { default: autoTable }, logo, fullLogo] = await Promise.all([
    import('jspdf'),
    import('jspdf-autotable'),
    logoImage(appConfig.logo),
    logoImage(appConfig.fullLogoLight),
  ])
  const pdf = new jsPDF({ ...options, compress: true })
  const width = pdf.internal.pageSize.getWidth()

  // Encabezado: el logo completo (ya trae el nombre) y los datos de la empresa.
  pdf.addImage(fullLogo.data, 'PNG', 14, 6, 46, 46 * fullLogo.ratio, 'full', 'FAST')
  pdf.setFontSize(9).setFont('helvetica', 'normal').setTextColor(110)
  pdf.text(`${appConfig.company.address} · Tel. ${appConfig.company.phone}`, 14, 28)
  pdf.setTextColor(0)

  /** Se llama al final, para que la marca quede en todas las páginas. */
  const addWatermark = (document: jsPDF) => {
    if (!appConfig.watermark) return
    const size = width * 0.6
    for (let page = 1; page <= document.getNumberOfPages(); page++) {
      document.setPage(page)
      const height = document.internal.pageSize.getHeight()
      document.saveGraphicsState()
      document.setGState(new GState({ opacity: 0.08 }))
      document.addImage(logo.data, 'PNG', (width - size) / 2, (height - size * logo.ratio) / 2, size, size * logo.ratio, 'logo')
      document.restoreGraphicsState()
    }
  }

  return { pdf, autoTable, width, finish: () => addWatermark(pdf) }
}
