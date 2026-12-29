import { useEffect, useRef, useState, type MouseEvent } from 'react'
import { useBlocker, useLocation, useNavigate } from 'react-router'

const HOME = '/app'
const base = import.meta.env.BASE_URL.replace(/\/$/, '')

/** Verdadero mientras la app misma está regresando: no hay nada que atajar. */
let leaving = false

const openDialog = () => [...document.querySelectorAll<HTMLDialogElement>('dialog[open]')].at(-1)

/**
 * Orden del botón "atrás" dentro del panel. El historial queda siempre así:
 *   [tope] → Inicio → sección → pasos dentro de la sección
 * - Cambiar de sección desde el menú vuelve a partir de Inicio.
 * - Atrás con una ventana abierta solo cierra la ventana.
 * - Atrás en Inicio pregunta si se cierra la sesión.
 */
export function useAppHistory(sections: string[]) {
  const location = useLocation()
  const navigate = useNavigate()
  const [asking, setAsking] = useState(false)
  /** Posición de Inicio en el historial. */
  const home = useRef(0)
  /** Sección a abrir después de regresar hasta Inicio. */
  const pending = useRef<string | null>(null)

  // Al entrar al panel se colocan el tope e Inicio por debajo de la pantalla actual.
  useEffect(() => {
    const state = window.history.state ?? {}
    if (typeof state.anchor === 'number') {
      home.current = state.anchor
      return
    }
    const idx: number = state.idx ?? 0
    const here = window.location.href
    const onHome = window.location.pathname.replace(/\/$/, '') === base + HOME
    home.current = idx + 1
    window.history.replaceState({ usr: { guard: true }, key: 'tope', idx }, '', base + HOME)
    window.history.pushState({ usr: null, key: 'inicio', idx: idx + 1, anchor: idx + 1 }, '', base + HOME)
    if (!onHome) window.history.pushState({ ...state, idx: idx + 2, anchor: idx + 1 }, '', here)
    // Avisa al router en qué posición quedó.
    void navigate(window.location.pathname.slice(base.length) + window.location.search, { replace: true, state: state.usr })
  }, [navigate])

  useEffect(() => {
    if (window.history.state && window.history.state.anchor === undefined) {
      window.history.replaceState({ ...window.history.state, anchor: home.current }, '')
    }
    leaving = false
    const to = pending.current
    pending.current = null
    if (to) void navigate(to, { replace: true })
  }, [location.key, navigate])

  const blocker = useBlocker(({ historyAction, nextLocation }) => {
    if (historyAction !== 'POP' || leaving) return false
    const dialog = openDialog()
    if (dialog) dialog.dispatchEvent(new Event('cancel', { cancelable: true }))
    else if ((nextLocation.state as { guard?: boolean } | null)?.guard) setAsking(true)
    else return false
    return true
  })

  useEffect(() => {
    if (blocker.state === 'blocked') blocker.reset()
  }, [blocker])

  /** Atrapa los enlaces a las secciones del menú, estén donde estén. */
  const onClickCapture = (event: MouseEvent) => {
    const link = (event.target as Element).closest('a')
    if (!link || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey) return
    const to = link.pathname.slice(base.length)
    if (link.origin !== window.location.origin || !sections.includes(to)) return
    event.preventDefault()
    if (to === location.pathname) return

    const depth = (window.history.state?.idx ?? 0) - home.current
    if (depth <= 0) void navigate(to)
    else if (to !== HOME && depth === 1) void navigate(to, { replace: true })
    else {
      leaving = true
      // A Inicio se llega regresando; otra sección reemplaza a la primera sobre Inicio.
      pending.current = to === HOME ? null : to
      void navigate(to === HOME ? -depth : 1 - depth)
    }
  }

  return { asking, stay: () => setAsking(false), onClickCapture }
}

/**
 * Regresa de un formulario a su lista sin dejarlo en el historial.
 * La lista lo abre con `state: FROM_LIST`.
 */
export function useBackTo(list: string) {
  const navigate = useNavigate()
  const fromList = (useLocation().state as { fromList?: boolean } | null)?.fromList
  return () => {
    if (!fromList) return void navigate(list, { replace: true })
    leaving = true
    void navigate(-1)
  }
}

export const FROM_LIST = { state: { fromList: true } }
