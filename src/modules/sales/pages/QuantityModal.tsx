import { useState, type FormEvent } from 'react'
import { Badge } from '@/components/atoms/Badge'
import { Button } from '@/components/atoms/Button'
import { ButtonGroup } from '@/components/atoms/ButtonGroup'
import { Icon } from '@/components/atoms/Icon'
import { Input } from '@/components/atoms/Input'
import { FormField } from '@/components/molecules/FormField'
import { NumberPad } from '@/components/molecules/NumberPad'
import { Modal } from '@/components/organisms/Modal'
import { cn } from '@/lib/cn'
import { money } from '@/lib/money'
import { typeKey } from '@/lib/typeKey'
import { useIsDesktop } from '@/lib/useIsDesktop'
import { amount } from '@/modules/inventory/types'
import { productName, type Product } from '@/modules/products/types'
import { isWholesale, lineFor } from '../types'

interface Props {
  product: Product
  /** Cantidad que se está corrigiendo. */
  current?: number
  /** Lo máximo que se puede vender según el inventario. */
  available: number
  /** Lo apartado por reservas, que ya no entra en `available`. */
  held?: number
  /** Lo que la cuenta ya tiene de este corte en otras líneas. */
  already?: number
  special?: number
  charged?: number
  /** Al reservar la cantidad es opcional: se puede pesar después. */
  booking?: boolean
  onSave: (quantity: number, special?: number, charged?: number) => void
  onClose: () => void
}

/** Cuánto lleva de un corte; muestra al instante el precio que corresponde. */
export function QuantityModal({ product, current, available, held = 0, already = 0, special, charged, booking, onSave, onClose }: Props) {
  // Sin valor propio, el monto es el sugerido y sigue al peso.
  const [fixed, setFixed] = useState(charged ? String(charged) : null)
  const [price, setPrice] = useState(special ? String(special) : '')
  const [text, setText] = useState(current ? String(current) : '')
  // En celular se usa el teclado propio: escribe en el campo que se tocó.
  const mobile = !useIsDesktop()
  const [active, setActive] = useState<'weight' | 'price' | 'charge'>('weight')
  const [fresh, setFresh] = useState(true)
  const keyboard = mobile ? 'none' : undefined
  const focus = (field: typeof active) => {
    setActive(field)
    setFresh(true)
  }
  const quantity = Number(text) || 0
  const tooMuch = quantity > available
  const line = lineFor(product, quantity, Number(price), amount(already + quantity))
  const quick = product.unit === 'kg' ? [0.5, 1, 2, 5, 10] : [1, 2, 3, 5, 10]

  const press = (key: string) => {
    if (active === 'weight') setText(typeKey(text, key, { fresh, decimal: product.unit === 'kg', max: 7 }))
    else if (active === 'price') setPrice(typeKey(price, key, { fresh }))
    else {
      // Al borrar todo vuelve el monto sugerido.
      const shownAmount = fixed ?? (quantity > 0 ? String(line.total) : '')
      setFixed(typeKey(shownAmount, key, { fresh }) || null)
    }
    setFresh(false)
  }

  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (quantity > 0 && !tooMuch) onSave(quantity, Number(price) || undefined, Number(fixed) || undefined)
  }

  return (
    <Modal title={productName(product)} icon="cart" onClose={onClose}>
      <form onSubmit={submit} className="space-y-3 md:space-y-4">
        <FormField
          label={product.unit !== 'kg' ? 'Unidades' : booking ? 'Cuánto pide (kg)' : 'Peso de la balanza (kg)'}
          error={tooMuch ? (available > 0 ? `Solo quedan ${available} ${product.unit}` : held ? 'Está apartado' : 'Está agotado') + (held ? ` (${amount(held)} ${product.unit} reservados)` : '') : undefined}
        >
          {(field) => (
            <Input
              {...field}
              autoFocus
              only={product.unit === 'kg' ? 'decimal' : 'number'}
              inputMode={keyboard}
              maxLength={7}
              className={cn(field.className, 'text-center text-2xl! font-bold')}
              value={text}
              onFocus={() => focus('weight')}
              onChange={(e) => setText(e.target.value)}
            />
          )}
        </FormField>
        {!mobile && (
          <div className="grid grid-cols-5 gap-2">
            {quick.map((n) => (
              <Button key={n} variant="secondary" className="px-0" onClick={() => setText(String(n))}>
                {n}
              </Button>
            ))}
          </div>
        )}
        {already > 0 && (
          <p className="text-center text-sm font-bold text-primary">
            Ya lleva {already} {product.unit}
            {quantity > 0 && ` → ${amount(already + quantity)} ${product.unit} en total`}
          </p>
        )}
        <FormField label={`Precio especial por ${product.unit} (opcional)`} icon="tag">
          {(field) => <Input {...field} only="decimal" inputMode={keyboard} maxLength={8} value={price} onFocus={() => focus('price')} onChange={(e) => setPrice(e.target.value)} />}
        </FormField>
        <div className="flex items-center justify-between gap-3 rounded-control bg-primary-soft p-3">
          <span className="text-sm whitespace-nowrap">
            <span className="block">
              {money(line.price)} / {product.unit}
            </span>
            {quantity > 0 && <span className="block text-xs text-muted">Sale {money(quantity * line.price)}</span>}
            {line.list ? <Badge solid tone="success">Rebajado</Badge> : !Number(price) && isWholesale(product, amount(already + quantity)) && <Badge solid>Por mayor</Badge>}
          </span>
          {/* El monto sugerido se puede tocar y cambiar. */}
          <div className="w-36">
            <FormField label="Cobrar Bs">
              {(field) => (
                <Input
                  {...field}
                  only="decimal"
                  inputMode={keyboard}
                  maxLength={8}
                  aria-label="Monto a cobrar"
                  className={cn(field.className, 'text-center text-2xl! font-bold text-primary')}
                  value={fixed ?? (quantity > 0 ? String(line.total) : '')}
                  onFocus={(e) => {
                    focus('charge')
                    e.target.select()
                  }}
                  onChange={(e) => setFixed(e.target.value)}
                />
              )}
            </FormField>
          </div>
        </div>
        {mobile && <NumberPad onKey={press} decimal={active !== 'weight' || product.unit === 'kg'} />}
        <ButtonGroup end>
          {/* Al reservar, en su lugar va "Pesar después": para cerrar ya está la X. */}
          {booking ? (
            <Button variant="secondary" className="gap-2" onClick={() => onSave(0, Number(price) || undefined)}>
              <Icon name="calendar" /> {product.unit === 'kg' ? 'Pesar después' : 'Contar después'}
            </Button>
          ) : (
            <Button variant="secondary" onClick={onClose}>
              Cancelar
            </Button>
          )}
          <Button type="submit" disabled={!quantity || tooMuch}>
            {current ? 'Cambiar' : current === 0 ? 'Guardar' : 'Agregar'}
          </Button>
        </ButtonGroup>
      </form>
    </Modal>
  )
}
