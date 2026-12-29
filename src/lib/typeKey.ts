/** Lo que queda escrito al tocar una tecla. Con `fresh`, el primer número reemplaza lo que había. */
export function typeKey(value: string, key: string, { fresh = false, decimal = true, max = 8 } = {}) {
  if (key === '⌫') return value.slice(0, -1)
  const base = fresh ? '' : value
  if (key === '.') return !decimal || base.includes('.') ? base : `${base || '0'}.`
  if (base.length >= max) return base
  return base === '0' ? key : base + key
}
