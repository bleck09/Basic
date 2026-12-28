// Cálculo del cobro. Se trabaja en centavos para que no fallen los decimales.
export const paymentMethods = ['Efectivo', 'QR', 'Mixto'] as const
export type PaymentMethod = (typeof paymentMethods)[number]

export interface Payment {
  method: PaymentMethod
  /** Efectivo que entregó el cliente. */
  cash: number
  qr: number
  change: number
}

const cents = (value: number) => Math.round(value * 100)

/** "qr" solo cuenta en el pago mixto; "cash", en efectivo y mixto. */
export function checkPayment(method: PaymentMethod, total: number, cash: number, qr: number) {
  const due = cents(total)
  const paidQr = method === 'QR' ? due : method === 'Mixto' ? cents(qr) : 0
  const paidCash = method === 'QR' ? 0 : cents(cash)
  const difference = paidCash + paidQr - due
  // En mixto deben usarse las dos formas, y el QR no puede pasar del total.
  const error = method === 'Mixto' && (paidQr <= 0 || paidQr >= due) ? 'El QR debe ser menor que el total' : null
  return {
    error,
    missing: Math.max(-difference, 0) / 100,
    ok: !error && difference >= 0,
    payment: { method, cash: paidCash / 100, qr: paidQr / 100, change: Math.max(difference, 0) / 100 } satisfies Payment,
  }
}
