import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Alert } from '@/components/atoms/Alert'
import { Avatar } from '@/components/atoms/Avatar'
import { Button } from '@/components/atoms/Button'
import { ButtonGroup } from '@/components/atoms/ButtonGroup'
import { Icon } from '@/components/atoms/Icon'
import { Card } from '@/components/molecules/Card'
import { EmptyState } from '@/components/molecules/EmptyState'
import { HeroBanner } from '@/components/molecules/HeroBanner'
import { Loading } from '@/components/molecules/Loading'
import { appConfig } from '@/config/app'
import { toast } from '@/lib/toast'
import { answerReset, codeRecovery, listResets, type Reset } from './recoveryApi'

const message = (reset: Reset) => `${appConfig.name}: tu código para cambiar la contraseña es ${reset.code}. Vence en 15 minutos.`
// Sin código de país se asume Bolivia (591).
const whatsapp = (reset: Reset) => `https://wa.me/${reset.phone.length === 8 ? '591' : ''}${reset.phone}?text=${encodeURIComponent(message(reset))}`

/** El super admin aprueba las solicitudes y envía el código al celular registrado. */
export function ResetsPage() {
  const client = useQueryClient()
  const { data = [], isPending, isError, dataUpdatedAt } = useQuery({ queryKey: ['resets'], queryFn: listResets, refetchInterval: 30_000 })
  const answer = useMutation({
    mutationFn: ({ id, approve }: { id: string; approve: boolean }) => answerReset(id, approve),
    onSuccess: () => client.invalidateQueries({ queryKey: ['resets'] }),
    onError: (error) => toast.error(error.message),
  })

  const copy = (code: string) =>
    navigator.clipboard.writeText(code).then(
      () => toast.success('Código copiado'),
      () => toast.error('No se pudo copiar'),
    )

  return (
    <div className="flex flex-1 flex-col gap-4">
      <HeroBanner label="Solicitudes de contraseña" value={data.filter((r) => r.status === 'pending').length} caption="Pendientes" />
      {!codeRecovery ? (
        <Alert>Falta instalar el servidor de recuperación (server/recovery).</Alert>
      ) : isError ? (
        <Alert>No se pudieron cargar las solicitudes.</Alert>
      ) : isPending ? (
        <Loading />
      ) : !data.length ? (
        <EmptyState fill title="Sin solicitudes" icon="key" />
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {data.map((reset) => (
            <li key={reset.id}>
              <Card>
                <div className="flex items-center gap-3">
                  <Avatar name={reset.name} />
                  <div className="min-w-0">
                    <p className="truncate font-bold">{reset.name}</p>
                    <p className="truncate text-sm text-muted">{reset.phone}</p>
                  </div>
                </div>
                {reset.status === 'approved' && Date.parse(reset.expiresAt) > dataUpdatedAt ? (
                  <>
                    <p className="rounded-control bg-primary-soft p-3 text-center text-3xl font-bold tracking-[0.3em] text-primary">{reset.code}</p>
                    <ButtonGroup>
                      <Button variant="secondary" className="gap-2" onClick={() => copy(reset.code)}>
                        <Icon name="card" /> Copiar
                      </Button>
                      <Button className="gap-2" onClick={() => window.open(whatsapp(reset), '_blank', 'noopener')}>
                        <Icon name="phone" /> WhatsApp
                      </Button>
                    </ButtonGroup>
                  </>
                ) : (
                  <ButtonGroup>
                    <Button variant="secondary" disabled={answer.isPending} onClick={() => answer.mutate({ id: reset.id, approve: false })}>
                      Rechazar
                    </Button>
                    <Button className="gap-2" disabled={answer.isPending} onClick={() => answer.mutate({ id: reset.id, approve: true })}>
                      <Icon name="check" /> {reset.status === 'approved' ? 'Nuevo código' : 'Aprobar'}
                    </Button>
                  </ButtonGroup>
                )}
              </Card>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
