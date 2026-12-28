import { useState, type FormEvent } from 'react'
import { Button } from '@/components/atoms/Button'
import { ButtonGroup } from '@/components/atoms/ButtonGroup'
import { Input } from '@/components/atoms/Input'
import { SocialIcon } from '@/components/atoms/SocialIcon'
import { FormField } from '@/components/molecules/FormField'
import { RadioGroup } from '@/components/molecules/RadioGroup'
import { Modal } from '@/components/organisms/Modal'
import { brand } from '../content'

export interface Customer {
  name: string
  delivery: boolean
  address: string
}

export interface OrderItem {
  name: string
  picture: string
  /** Cantidad ya escrita, p. ej. "1½ kg". */
  amount: string
}

interface Props {
  items: OrderItem[]
  /** Suma o resta una porción: 1 o -1. */
  onStep: (name: string, direction: 1 | -1) => void
  customer: Customer
  onCustomer: (customer: Customer) => void
  onSend: (message: string) => void
  onClose: () => void
}

const step = 'flex size-8 items-center justify-center rounded-full bg-primary-soft font-bold text-primary'

/** Revisión del pedido antes de enviarlo por WhatsApp. */
export function OrderModal({ items, onStep, customer, onCustomer, onSend, onClose }: Props) {
  const [tried, setTried] = useState(false)
  const name = customer.name.trim()
  const address = customer.address.trim()
  const set = (change: Partial<Customer>) => onCustomer({ ...customer, ...change })

  const message = [
    `Hola ${brand.name}, soy ${name || '(tu nombre)'}. Quiero pedir:`,
    ...items.map((i) => `• ${i.amount} de ${i.name}`),
    customer.delivery ? `Envío a domicilio: ${address || '(tu dirección)'}` : 'Paso a recoger en la tienda.',
  ].join('\n')

  const submit = (event: FormEvent) => {
    event.preventDefault()
    setTried(true)
    if (name && (!customer.delivery || address)) onSend(message)
  }

  return (
    <Modal title="Tu pedido" icon="cart" onClose={onClose}>
      <form onSubmit={submit} noValidate className="space-y-4">
        <ul className="divide-y divide-border">
          {items.map((i) => (
            <li key={i.name} className="flex items-center gap-3 py-2">
              <img src={i.picture} alt="" className="size-10 rounded-control object-cover" />
              <span className="min-w-0 flex-1 truncate font-semibold">{i.name}</span>
              <button type="button" aria-label={`Quitar ${i.name}`} onClick={() => onStep(i.name, -1)} className={step}>
                −
              </button>
              <span className="min-w-16 text-center text-sm font-bold">{i.amount}</span>
              <button type="button" aria-label={`Sumar ${i.name}`} onClick={() => onStep(i.name, 1)} className={step}>
                +
              </button>
            </li>
          ))}
        </ul>

        <FormField label="Tu nombre" icon="user" required error={tried && !name ? 'Escribe tu nombre' : undefined}>
          {(field) => <Input {...field} only="letters" maxLength={40} autoComplete="name" value={customer.name} onChange={(e) => set({ name: e.target.value })} />}
        </FormField>

        <RadioGroup
          legend="Entrega"
          name="delivery"
          selected={customer.delivery ? 'home' : 'store'}
          options={[
            { value: 'store', label: 'Recojo en tienda' },
            { value: 'home', label: 'A domicilio' },
          ]}
          onChange={(e) => set({ delivery: e.target.value === 'home' })}
        />

        {customer.delivery && (
          <FormField label="Dirección o referencia" icon="pin" required error={tried && !address ? 'Escribe dónde entregar' : undefined}>
            {(field) => <Input {...field} maxLength={100} value={customer.address} onChange={(e) => set({ address: e.target.value })} />}
          </FormField>
        )}

        <div className="space-y-1">
          <p className="text-sm font-medium">Así se enviará</p>
          <p className="rounded-card rounded-tr-none bg-success/10 p-3 text-sm whitespace-pre-line">{message}</p>
        </div>

        <ButtonGroup end>
          <Button variant="secondary" onClick={onClose}>
            Seguir viendo
          </Button>
          <Button type="submit" className="gap-2 bg-whatsapp hover:bg-whatsapp">
            <SocialIcon name="whatsapp" className="size-5" /> Enviar
          </Button>
        </ButtonGroup>
      </form>
    </Modal>
  )
}
