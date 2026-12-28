export interface Area {
  x: number
  y: number
  width: number
  height: number
}

/** Recorta esa parte y la reduce a un WebP (data URL) para guardarlo en Firestore. */
export function cropImage(image: HTMLImageElement, area: Area, width: number, height: number) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const context = canvas.getContext('2d')!
  context.fillStyle = 'white'
  context.fillRect(0, 0, width, height)
  context.drawImage(image, area.x, area.y, area.width, area.height, 0, 0, width, height)
  const webp = canvas.toDataURL('image/webp', 0.75)
  // Algunos navegadores (Safari) no crean WebP y devuelven un PNG pesado: ahí se usa JPEG.
  return webp.startsWith('data:image/webp') ? webp : canvas.toDataURL('image/jpeg', 0.75)
}
