// El teclado del celular tapa la pantalla. Aquí se detecta, se avisa al CSS (ver theme.css)
// y se lleva a la vista el campo que se está llenando.
const view = window.visualViewport
if (view) {
  let width = 0
  let full = 0
  let open = false
  const reveal = () =>
    setTimeout(() => {
      const field = document.activeElement
      if (field?.matches('input:not([type=checkbox], [type=radio], [type=file], [type=range]), textarea')) field.scrollIntoView({ block: 'center', behavior: 'smooth' })
    }, 100)
  const update = () => {
    // Al girar el celular se vuelve a medir la pantalla completa.
    if (view.width !== width) {
      width = view.width
      full = 0
    }
    full = Math.max(full, view.height)
    const now = full - view.height > 150
    // En iPhone la página no se encoge: esto es lo que queda debajo del teclado.
    const covered = now ? Math.max(0, Math.round(window.innerHeight - view.height)) : 0
    const root = document.documentElement
    root.toggleAttribute('data-keyboard', now)
    root.toggleAttribute('data-covered', covered > 150)
    root.style.setProperty('--keyboard', `${covered}px`)
    if (now && !open) reveal()
    open = now
  }
  view.addEventListener('resize', update)
  // Al pasar de un campo a otro con el teclado ya abierto.
  document.addEventListener('focusin', () => open && reveal())
  update()
}
