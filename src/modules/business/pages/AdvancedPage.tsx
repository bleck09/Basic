import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useRef, useState, type FormEvent } from 'react'
import { Alert } from '@/components/atoms/Alert'
import { Button } from '@/components/atoms/Button'
import { Icon } from '@/components/atoms/Icon'
import { Input } from '@/components/atoms/Input'
import { PasswordInput } from '@/components/atoms/PasswordInput'
import { Card } from '@/components/molecules/Card'
import { FormField } from '@/components/molecules/FormField'
import { ConfirmDialog } from '@/components/organisms/ConfirmDialog'
import { Modal } from '@/components/organisms/Modal'
import { cn } from '@/lib/cn'
import { shortDate, toISO } from '@/lib/dates'
import { toast } from '@/lib/toast'
import { checkAccess } from '../advancedApi'
import { lastBackup } from '../backup'
import { BackupButton } from '../BackupButton'
import { applyRestore, planRestore } from '../restore'

/** Copia y carga de datos, detrás de una clave propia. Se pide cada vez que se entra. */
export function AdvancedPage() {
  const [open, setOpen] = useState(false)
  return <div className="mx-auto w-full max-w-md space-y-4">{open ? <Tools /> : <Gate onOpen={() => setOpen(true)} />}</div>
}

/**
 * Requisitos de señuelo: parecen pedir una contraseña "fuerte" para despistar a quien pruebe.
 * No deciden nada; lo único que vale es lo que comprueba `checkAccess`.
 */
const decoys: [string, (password: string) => boolean][] = [
  ['Mayúscula', (p) => /[A-Z]/.test(p)],
  ['Minúscula', (p) => /[a-z]/.test(p)],
  ['Número', (p) => /\d/.test(p)],
  ['Símbolo (@#$%)', (p) => /[^A-Za-z0-9\s]/.test(p)],
  ['8 caracteres o más', (p) => p.length >= 8],
]

const meetsAll = (password: string) => decoys.every(([, passes]) => passes(password))

/** Por qué no entró. El de los requisitos es señuelo: lo que falla es la clave. */
function reason(error: Error, password: string) {
  if (error.message.startsWith('Bloqueado hasta')) return 'Acceso bloqueado'
  return meetsAll(password) ? 'Usuario o contraseña incorrectos' : 'La contraseña no cumple los requisitos'
}

/** Medidor, también de señuelo: según cuántos requisitos cumple. */
function Strength({ password }: { password: string }) {
  const met = decoys.filter(([, passes]) => passes(password)).length
  const level = !password ? 0 : met < 3 ? 1 : met < decoys.length ? 2 : 3
  const [label, text, bar] = [
    ['—', 'text-muted', ''],
    ['Débil', 'text-danger', 'bg-danger'],
    ['Más o menos', 'text-warning', 'bg-warning'],
    ['Fuerte', 'text-success', 'bg-success'],
  ][level]
  return (
    <div className="space-y-3 rounded-card border border-border bg-bg p-3">
      <div>
        <p className="flex justify-between text-xs font-bold">
          <span className="text-muted">Seguridad</span>
          <span className={text}>{label}</span>
        </p>
        <div aria-hidden className="mt-1.5 grid grid-cols-3 gap-1.5">
          {[1, 2, 3].map((step) => (
            <span key={step} className={cn('h-1.5 rounded-full transition', step <= level ? bar : 'bg-border')} />
          ))}
        </div>
      </div>
      <ul aria-label="La contraseña debe tener" className="grid grid-cols-2 gap-x-3 gap-y-2 text-xs font-semibold">
        {decoys.map(([name, passes]) => {
          const ok = passes(password)
          return (
            <li key={name} className={cn('flex items-center gap-2 last:col-span-2', ok ? 'text-success' : 'text-muted')}>
              <span className={cn('flex size-5 shrink-0 items-center justify-center rounded-full border-2', ok ? 'border-success bg-success text-on-primary' : 'border-border bg-surface')}>
                {ok && <Icon name="check" className="size-3" />}
              </span>
              {name}
            </li>
          )
        })}
      </ul>
    </div>
  )
}

function Gate({ onOpen }: { onOpen: () => void }) {
  const [user, setUser] = useState('')
  const [password, setPassword] = useState('')
  const enter = useMutation({
    mutationFn: (typed: string) => checkAccess(user, typed),
    onSuccess: onOpen,
    onError: () => setPassword(''),
  })
  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (user.trim() && password) enter.mutate(password)
  }

  return (
    <Card title="Configuración avanzada">
      <form onSubmit={submit} noValidate className="space-y-4">
        <FormField label="Usuario" icon="user" required>
          {(field) => <Input {...field} autoComplete="off" maxLength={40} value={user} onChange={(e) => setUser(e.target.value)} />}
        </FormField>
        <FormField label="Contraseña" icon="key" required>
          {(field) => <PasswordInput {...field} autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} />}
        </FormField>
        <Strength password={password} />
        <Button type="submit" className="w-full" disabled={enter.isPending}>
          {enter.isPending ? 'Un momento...' : 'Entrar'}
        </Button>
      </form>
      {enter.isError && (
        <Modal title={reason(enter.error, enter.variables)} centered onClose={() => enter.reset()}>
          {/* Más despiste: la lista de lo que "falta" en lo que escribió. */}
          {!meetsAll(enter.variables) && (
            <ul className="mb-3 space-y-1.5 rounded-card bg-bg p-3 text-sm font-semibold">
              {decoys
                .filter(([, passes]) => !passes(enter.variables))
                .map(([name]) => (
                  <li key={name} className="flex items-center gap-2">
                    <Icon name="close" className="size-4 shrink-0 text-danger" /> Falta: {name.toLowerCase()}
                  </li>
                ))}
            </ul>
          )}
          <p className="mb-4 text-center text-sm font-semibold text-danger">{enter.error.message}</p>
          <Button className="w-full" onClick={() => enter.reset()}>
            Entendido
          </Button>
        </Modal>
      )}
    </Card>
  )
}

function Tools() {
  const client = useQueryClient()
  const input = useRef<HTMLInputElement>(null)
  const [last, setLast] = useState(lastBackup)
  const [confirm, setConfirm] = useState(false)
  const [done, setDone] = useState(0)
  const plan = useMutation({ mutationFn: planRestore })
  const load = useMutation({
    mutationFn: () => applyRestore(plan.data!, (step, total) => setDone(Math.round((step / total) * 100))),
    onSuccess: () => {
      toast.success('Datos cargados')
      plan.reset()
      return client.invalidateQueries()
    },
  })
  const found = plan.data

  return (
    <>
      <Card title="Copia de seguridad">
        <p className="text-sm text-muted">{last ? `Última en este equipo: ${shortDate(last)}` : 'Todavía no hay copias en este equipo.'}</p>
        <BackupButton label="Descargar copia" className="w-full gap-2" onDone={() => setLast(lastBackup())} />
        <p className="text-xs text-muted">Guárdala fuera de la cuenta de Firebase: tu computadora o un USB.</p>
      </Card>
      <Card title="Cargar datos">
        <p className="text-sm text-muted">Solo agrega lo que falta: no borra ni cambia lo que ya está.</p>
        <input
          ref={input}
          type="file"
          accept="application/json,.json"
          hidden
          onChange={(e) => {
            const file = e.target.files?.[0]
            load.reset()
            if (file) plan.mutate(file)
            // Para poder elegir el mismo archivo otra vez.
            e.target.value = ''
          }}
        />
        <Button variant="secondary" className="w-full gap-2" disabled={plan.isPending || load.isPending} onClick={() => input.current?.click()}>
          <Icon name="folder" /> {plan.isPending ? 'Revisando...' : 'Elegir copia'}
        </Button>
        {plan.isError && <Alert>{plan.error.message}</Alert>}
        {found && (
          <>
            <p className="rounded-card bg-primary-soft p-3 text-sm">
              {found.date && <span className="block">Copia del {shortDate(toISO(new Date(found.date)))}</span>}
              <span className="block font-bold">Se agregan: {found.add.length}</span>
              <span className="block">Ya están y no se tocan: {found.kept}</span>
            </p>
            {load.isError && <Alert>{load.error.message}</Alert>}
            {load.isPending && <progress aria-label="Avance de la carga" max={100} value={done} className="h-2 w-full accent-primary" />}
            {found.add.length > 0 && (
              <Button className="w-full" disabled={load.isPending} onClick={() => setConfirm(true)}>
                {load.isPending ? `Cargando... ${done}%` : 'Cargar datos'}
              </Button>
            )}
          </>
        )}
      </Card>
      {confirm && found && (
        <ConfirmDialog
          title="¿Cargar datos?"
          message={`Se agregarán ${found.add.length} registros. No se puede deshacer.`}
          confirmLabel="Cargar"
          onConfirm={() => {
            setConfirm(false)
            setDone(0)
            load.mutate()
          }}
          onClose={() => setConfirm(false)}
        />
      )}
    </>
  )
}
