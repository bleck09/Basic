import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router'
import { Alert } from '@/components/atoms/Alert'
import { Button } from '@/components/atoms/Button'
import { Icon } from '@/components/atoms/Icon'
import { Card } from '@/components/molecules/Card'
import { ImageDropzone } from '@/components/molecules/ImageDropzone'
import { Loading } from '@/components/molecules/Loading'
import { can } from '@/config/permissions'
import { toast } from '@/lib/toast'
import { useAuth } from '@/modules/auth/useAuth'
import { getPayQr, savePayQr } from '../businessApi'

/** Datos del negocio que cambian el admin y el super admin. */
export function BusinessPage() {
  const client = useQueryClient()
  const { user } = useAuth()
  const navigate = useNavigate()
  const { data = '', isPending, isError } = useQuery({ queryKey: ['pay-qr'], queryFn: getPayQr })
  const save = useMutation({
    mutationFn: savePayQr,
    onSuccess: () => {
      toast.success('QR guardado')
      return client.invalidateQueries({ queryKey: ['pay-qr'] })
    },
    onError: (error) => toast.error(error.message),
  })

  if (isError) return <Alert>No se pudo cargar el QR.</Alert>
  if (isPending) return <Loading />

  return (
    <div className="mx-auto w-full max-w-md space-y-4">
      <Card title="QR para cobrar">
        <div className="space-y-3">
          <p className="text-sm text-muted">Sale en pantalla al cobrar por QR. Encuadra solo el código.</p>
          <ImageDropzone value={data} onChange={(qr) => save.mutate(qr)} width={600} height={600} />
        </div>
      </Card>
      {can(user?.role, 'backup.manage') && (
        <Button variant="secondary" className="w-full gap-2 rounded-card! py-3" onClick={() => navigate('/app/avanzado')}>
          <Icon name="key" /> Configuración avanzada
        </Button>
      )}
    </div>
  )
}
