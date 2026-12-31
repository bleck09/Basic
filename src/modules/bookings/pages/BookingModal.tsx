import { useState, type FormEvent } from 'react'
import { Button } from '@/components/atoms/Button'
import { ButtonGroup } from '@/components/atoms/ButtonGroup'
import { Input } from '@/components/atoms/Input'
import { DatePicker } from '@/components/molecules/DatePicker'
import { FormField } from '@/components/molecules/FormField'
import { RadioGroup } from '@/components/molecules/RadioGroup'
import { Modal } from '@/components/organisms/Modal'
import { today } from '@/lib/dates'
import type { ReceiptLine } from '@/lib/receipt'
import { PayQr } from '@/modules/business/PayQr'
import { cents, payMethods, type PayMethod } from '@/modules/credits/types'
import { tomorrow, totalText, unweighed, type Booking } from '../types'
import { BookingSummary } from './BookingSummary'

export type BookingData = Pick<Booking, 'customer' | 'phone' | 'forDate' | 'time' | 'advance' | 'method'>

type Pays = 'none' | 'part' | 'all'

/** Para quién es, para cuándo y cuánto paga. */
export function BookingModal({ total, lines, busy, onConfirm, onClose }: { total: number; lines: ReceiptLine[]; busy?: boolean; onConfirm: (data: BookingData) => void; onClose: () => void }) {
  const [customer, setCustomer] = useState('')
  const [phone, setPhone] = useState('')
  const [forDate, setForDate] = useState(tomorrow)
  const [time, setTime] = useState('')
  const [pays, setPays] = useState<Pays>('none')
  const [text, setText] = useState('')
  const [method, setMethod] = useState<PayMethod>('Efectivo')
  const [tried, setTried] = useState(false)
  // Con algo por pesar no se sabe el total, así que no se puede pagar todo.
  const open = unweighed(lines)
  const choices: { value: Pays; label: string }[] = [{ value: 'none', label: 'No' }, { value: 'part', label: 'Adelanto' }, ...(open ? [] : [{ value: 'all' as const, label: 'Todo' }])]
  const advance = pays === 'all' ? total : pays === 'part' ? cents(Number(text)) : 0
  const past = forDate < today()
  // Sin total todavía, el adelanto no tiene tope.
  const over = !open && advance > total
  const badAdvance = pays === 'part' && (advance <= 0 || over)

  const submit = (event: FormEvent) => {
    event.preventDefault()
    setTried(true)
    if (!customer.trim() || past || badAdvance) return
    onConfirm({ customer: customer.trim(), phone, forDate, time, advance, method })
  }

  return (
    <Modal title={`Reserva · ${totalText(total, lines)}`} icon="calendar" onClose={onClose}>
      <form onSubmit={submit} noValidate className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField label="Cliente" icon="user" required error={tried && !customer.trim() ? 'Escribe el nombre' : undefined}>
            {(field) => <Input {...field} autoFocus maxLength={60} value={customer} onChange={(e) => setCustomer(e.target.value)} />}
          </FormField>
          <FormField label="Celular (opcional)" icon="phone">
            {(field) => <Input {...field} only="number" maxLength={15} value={phone} onChange={(e) => setPhone(e.target.value)} />}
          </FormField>
        </div>
        <div className="grid grid-cols-[3fr_2fr] gap-3">
          <FormField label="Para cuándo" required error={past ? 'Ya pasó' : undefined}>
            {(field) => <DatePicker {...field} value={forDate} onChange={setForDate} />}
          </FormField>
          <FormField label="Hora (opcional)">{(field) => <Input {...field} type="time" value={time} onChange={(e) => setTime(e.target.value)} />}</FormField>
        </div>
        <RadioGroup legend="¿Paga ahora?" name="pays" selected={pays} options={choices} onChange={(e) => setPays(e.target.value as Pays)} />
        {pays !== 'none' && (
          <>
            {pays === 'part' && (
              <FormField label="Adelanto (Bs)" required error={tried && badAdvance ? (over ? 'Es más que el total' : 'Escribe cuánto deja') : undefined}>
                {(field) => <Input {...field} autoFocus only="decimal" maxLength={9} value={text} onChange={(e) => setText(e.target.value)} />}
              </FormField>
            )}
            <RadioGroup legend="Forma de pago" name="advance" selected={method} options={payMethods.map((m) => ({ value: m, label: m }))} onChange={(e) => setMethod(e.target.value as PayMethod)} />
            {method === 'QR' && <PayQr />}
          </>
        )}
        <BookingSummary total={total} lines={lines} advance={advance} />
        {/* Para avisarle al cliente antes de anotar. */}
        <p className="text-center text-xs font-bold text-muted">{!open && advance >= total ? 'Pagando todo, el precio queda fijo.' : 'Se cobra el precio del día que recoge.'}</p>
        <ButtonGroup end>
          <Button variant="secondary" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" disabled={busy}>
            Reservar
          </Button>
        </ButtonGroup>
      </form>
    </Modal>
  )
}
