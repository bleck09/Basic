import { useEffect, useState } from 'react'
import type { PayMethod } from '@/modules/credits/types'

/** Cada vez que se agrega un corte es una línea aparte. */
export interface Item {
  key: number
  productId: string
  quantity: number
  /** Precio especial, si hay. */
  special?: number
  /** Monto a cobrar puesto a mano, si hay. */
  charged?: number
}

/** Una cuenta abierta: lo que lleva un cliente antes de pagar. */
export interface Order {
  id: number
  items: Item[]
  discount: string
  customer: string
  document: string
  /** La cuenta es una reserva que se está anotando: no se cobra. */
  booking?: boolean
  /** La cuenta cambia los productos de una reserva ya anotada. */
  editing?: string
  /** La cuenta entrega una reserva: se descuenta lo que ya adelantó. */
  delivery?: { id: string; advance: number; method: PayMethod }
}

const empty = (): Order => ({ id: Date.now(), items: [], discount: '', customer: '', document: '' })

/** Al pasar a otra cuenta, las de reserva que quedaron vacías se cierran solas. */
const leave = (orders: Order[], id: number) => orders.filter((o) => o.id === id || o.items.length || !(o.booking || o.delivery))

const storageKey = (userId: string) => `accounts:${userId}`

/** Deja abierta una cuenta para reservar o entregar; se llama antes de ir a Vender. */
export function openAccount(userId: string, change: Partial<Order>) {
  const key = storageKey(userId)
  let orders: Order[] = []
  try {
    orders = JSON.parse(sessionStorage.getItem(key) ?? 'null')?.orders ?? []
  } catch {
    // Si lo guardado no sirve, se empieza de cero.
  }
  // Si ya estaba abierta la misma, se vuelve a ella sin duplicarla.
  const same = orders.find((o) => (change.delivery ? o.delivery?.id === change.delivery.id : change.booking && o.booking && o.editing === change.editing))
  // El adelanto puede haber cambiado desde que se abrió. Al cambiar productos se parte de lo guardado en la reserva.
  const next = same ? { ...same, delivery: change.delivery, ...(change.editing && change) } : { ...empty(), ...change }
  // Las cuentas vacías sin usar no hacen falta, y cada reserva va en una sola cuenta.
  const booked = (o: Partial<Order>) => o.editing ?? o.delivery?.id
  const rest = orders.filter((o) => o.id === same?.id || ((o.items.length || (o.customer && !booked(o))) && !(booked(o) && booked(o) === booked(change))))
  sessionStorage.setItem(key, JSON.stringify({ orders: same ? rest.map((o) => (o.id === next.id ? next : o)) : [...rest, next], active: next.id }))
}

/** Cierra la cuenta de una reserva que ya no se va a entregar. */
export function closeDelivery(userId: string, bookingId: string) {
  const key = storageKey(userId)
  try {
    const saved = JSON.parse(sessionStorage.getItem(key) ?? 'null')
    if (saved) sessionStorage.setItem(key, JSON.stringify({ ...saved, orders: saved.orders.filter((o: Order) => o.delivery?.id !== bookingId && o.editing !== bookingId) }))
  } catch {
    // Si lo guardado no sirve, no hay nada que cerrar.
  }
}

/** Varias cuentas a la vez; se conservan aunque se cambie de pantalla o se recargue. */
export function useOrders(userId: string) {
  const key = storageKey(userId)
  const [state, setState] = useState<{ orders: Order[]; active: number }>(() => {
    try {
      const saved = JSON.parse(sessionStorage.getItem(key) ?? 'null')
      if (saved?.orders?.length) return saved
    } catch {
      // Si lo guardado no sirve, se empieza de cero.
    }
    const first = empty()
    return { orders: [first], active: first.id }
  })
  useEffect(() => sessionStorage.setItem(key, JSON.stringify(state)), [key, state])

  const current = state.orders.find((o) => o.id === state.active) ?? state.orders[0]
  return {
    orders: state.orders,
    current,
    select: (id: number) => setState((s) => ({ active: id, orders: leave(s.orders, id) })),
    add: () =>
      setState((s) => {
        const next = empty()
        return { orders: [...leave(s.orders, next.id), next], active: next.id }
      }),
    update: (change: (order: Order) => Partial<Order>) => setState((s) => ({ ...s, orders: s.orders.map((o) => (o.id === current.id ? { ...o, ...change(o) } : o)) })),
    /** Quita una cuenta; siempre queda al menos una. */
    remove: (id: number) =>
      setState((s) => {
        const rest = s.orders.filter((o) => o.id !== id)
        const orders = rest.length ? rest : [empty()]
        return { orders, active: orders.some((o) => o.id === s.active) ? s.active : orders[0].id }
      }),
  }
}
