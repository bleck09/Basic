import { useEffect, useRef } from 'react'

/**
 * Los [data-reveal] de adentro aparecen recién cuando entran en la pantalla (estilos en theme.css).
 * Los de una misma fila salen juntos; si entran varias filas a la vez, una tras otra.
 * Al volver arriba se esconden, para verlos aparecer de nuevo al bajar.
 */
export function useReveal<T extends HTMLElement>() {
  const ref = useRef<T>(null)

  useEffect(() => {
    const items = [...(ref.current?.querySelectorAll<HTMLElement>('[data-reveal]') ?? [])]
    const sight = new IntersectionObserver(
      (entries) => {
        const entering = entries.filter((e) => e.intersectionRatio >= 0.4 && !e.target.hasAttribute('data-shown'))
        const rows = [...new Set(entering.map((e) => Math.round(e.boundingClientRect.top)))].sort((a, b) => a - b)
        for (const e of entering) {
          const item = e.target as HTMLElement
          item.style.transitionDelay = `${rows.indexOf(Math.round(e.boundingClientRect.top)) * 0.18}s`
          item.setAttribute('data-shown', '')
        }
        // Solo se esconde lo que quedó por debajo de la pantalla.
        for (const e of entries) {
          if (e.isIntersecting || e.boundingClientRect.top < window.innerHeight) continue
          const item = e.target as HTMLElement
          item.style.transitionDelay = '0s'
          item.removeAttribute('data-shown')
        }
      },
      { threshold: [0, 0.4] },
    )
    items.forEach((item) => sight.observe(item))
    return () => sight.disconnect()
    // Sin lista de dependencias: si las fichas se vuelven a crear, también se observan las nuevas.
  })

  return ref
}
