import { useSyncExternalStore } from 'react'

const KEY = 'theme'
const listeners = new Set<() => void>()
const isDark = () => document.documentElement.dataset.theme === 'dark'

function apply(dark: boolean) {
  document.documentElement.dataset.theme = dark ? 'dark' : 'light'
  listeners.forEach((notify) => notify())
}

/** Se llama al arrancar para recuperar la preferencia. */
export const initTheme = () => apply(localStorage.getItem(KEY) === 'dark')

const subscribe = (notify: () => void) => {
  listeners.add(notify)
  return () => void listeners.delete(notify)
}

export function useTheme() {
  const dark = useSyncExternalStore(subscribe, isDark)
  const setDark = (value: boolean) => {
    localStorage.setItem(KEY, value ? 'dark' : 'light')
    apply(value)
  }
  return { dark, setDark }
}
