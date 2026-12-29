import { useEffect, useState } from 'react'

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
}

const empty = (): Order => ({ id: Date.now(), items: [], discount: '', customer: '', document: '' })

/** Varias cuentas a la vez; se conservan aunque se cambie de pantalla o se recargue. */
export function useOrders(userId: string) {
  const key = `accounts:${userId}`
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
    select: (id: number) => setState((s) => ({ ...s, active: id })),
    add: () =>
      setState((s) => {
        const next = empty()
        return { orders: [...s.orders, next], active: next.id }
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
