import { useState, type FormEvent } from 'react'
import { Button } from '@/components/atoms/Button'
import { Icon } from '@/components/atoms/Icon'
import { IconButton } from '@/components/atoms/IconButton'
import { Input } from '@/components/atoms/Input'
import { Card } from '@/components/molecules/Card'
import { ComboBox } from '@/components/molecules/ComboBox'
import { EmptyState } from '@/components/molecules/EmptyState'
import { FormField } from '@/components/molecules/FormField'
import { CheckoutModal } from '@/components/organisms/CheckoutModal'
import { ReceiptModal } from '@/components/organisms/ReceiptModal'
import { appConfig } from '@/config/app'
import { toISO } from '@/lib/dates'
import { money } from '@/lib/money'
import type { Payment } from '@/lib/payment'
import { receiptTotal, type Receipt, type ReceiptLine } from '@/lib/receipt'
import { toast } from '@/lib/toast'
import { useAuth } from '@/modules/auth/useAuth'
import { addSale, products } from './data'

const productOptions = products.map((p) => ({ value: p.value, label: p.label, description: money(p.price), icon: 'box' as const }))

export function NewSalePage() {
  const { user } = useAuth()
  const [customer, setCustomer] = useState('')
  const [document, setDocument] = useState('')
  const [charging, setCharging] = useState(false)
  const [product, setProduct] = useState('')
  const [quantity, setQuantity] = useState('1')
  const [lines, setLines] = useState<ReceiptLine[]>([])
  const [receipt, setReceipt] = useState<Receipt | null>(null)

  const add = (event: FormEvent) => {
    event.preventDefault()
    const found = products.find((p) => p.value === product)
    const amount = Number(quantity)
    if (!found || !amount) return toast.error('Elige producto y cantidad')
    const before = lines.find((l) => l.name === found.label)
    const next = { name: found.label, price: found.price, quantity: amount + (before?.quantity ?? 0) }
    setLines(before ? lines.map((l) => (l === before ? next : l)) : [...lines, next])
    setProduct('')
    setQuantity('1')
  }

  const sell = ({ method, cash, qr, change }: Payment) => {
    const sale = addSale({
      date: toISO(new Date()),
      customer: customer.trim() || 'Sin nombre',
      // El vendedor es quien inició sesión; no se puede elegir.
      seller: user?.name ?? '',
      payment: method,
      document: document.trim() || undefined,
      cash,
      qr,
      change,
      lines,
    })
    setCharging(false)
    setDocument('')
    toast.success('Venta registrada')
    setReceipt(sale)
    setLines([])
    setCustomer('')
  }

  return (
    <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-2">
      <Card title="Nueva venta">
        <div className="space-y-4">
          <FormField label="Cliente" icon="user">
            {(field) => <Input {...field} only="letters" value={customer} onChange={(e) => setCustomer(e.target.value)} />}
          </FormField>
          {appConfig.askCustomerDocument && (
            <FormField label="NIT o CI (opcional)" icon="card">
              {(field) => <Input {...field} only="alphanumeric" maxLength={20} value={document} onChange={(e) => setDocument(e.target.value)} />}
            </FormField>
          )}
          <form onSubmit={add} className="space-y-4">
            <FormField label="Producto">{(field) => <ComboBox {...field} value={product} onChange={setProduct} options={productOptions} />}</FormField>
            <div className="flex items-end gap-3">
              <div className="flex-1">
                <FormField label="Cantidad">{(field) => <Input {...field} only="number" maxLength={4} value={quantity} onChange={(e) => setQuantity(e.target.value)} />}</FormField>
              </div>
              <Button type="submit" variant="secondary" className="py-3">
                Agregar
              </Button>
            </div>
          </form>
        </div>
      </Card>

      <Card title="Detalle">
        {!lines.length ? (
          <EmptyState />
        ) : (
          <ul className="divide-y divide-border">
            {lines.map((line) => (
              <li key={line.name} className="flex items-center gap-3 py-2 text-sm">
                <span className="flex-1">
                  {line.quantity} × {line.name}
                </span>
                <span className="font-bold">{money(line.quantity * line.price)}</span>
                <IconButton icon="trash" tone="danger" label={`Quitar ${line.name}`} onClick={() => setLines(lines.filter((l) => l !== line))} />
              </li>
            ))}
          </ul>
        )}
        <p className="flex justify-between border-t border-border pt-3 text-xl font-bold text-primary">
          <span>Total</span>
          <span>{money(receiptTotal(lines))}</span>
        </p>
        <p className="text-sm text-muted">Vendedor: {user?.name}</p>
        <Button className="w-full gap-2" disabled={!lines.length} onClick={() => setCharging(true)}>
          <Icon name="dollar" /> Cobrar
        </Button>
      </Card>

      {charging && <CheckoutModal total={receiptTotal(lines)} onConfirm={sell} onClose={() => setCharging(false)} />}
      {receipt && <ReceiptModal receipt={receipt} onClose={() => setReceipt(null)} />}
    </div>
  )
}
