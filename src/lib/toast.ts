export interface Toast {
  id: number
  tone: 'success' | 'danger'
  message: string
}

let toasts: Toast[] = []
let nextId = 0
const listeners = new Set<() => void>()

function update(next: Toast[]) {
  toasts = next
  listeners.forEach((notify) => notify())
}

export const dismissToast = (id: number) => update(toasts.filter((t) => t.id !== id))

function show(tone: Toast['tone'], message: string) {
  const id = ++nextId
  update([...toasts, { id, tone, message }])
  setTimeout(() => dismissToast(id), 3500)
}

/** Aviso emergente desde cualquier parte: toast.success('Guardado'). */
export const toast = {
  success: (message: string) => show('success', message),
  error: (message: string) => show('danger', message),
}

export const subscribeToasts = (notify: () => void) => {
  listeners.add(notify)
  return () => void listeners.delete(notify)
}
export const getToasts = () => toasts
