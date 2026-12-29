import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Alert } from '@/components/atoms/Alert'
import { Card } from '@/components/molecules/Card'
import { ImageDropzone } from '@/components/molecules/ImageDropzone'
import { Loading } from '@/components/molecules/Loading'
import { toast } from '@/lib/toast'
import { getPayQr, savePayQr } from '../businessApi'

/** Datos del negocio que cambian el admin y el super admin. */
export function BusinessPage() {
  const client = useQueryClient()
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
    <div className="mx-auto w-full max-w-md">
      <Card title="QR para cobrar">
        <div className="space-y-3">
          <p className="text-sm text-muted">Sale en pantalla al cobrar por QR. Encuadra solo el código.</p>
          <ImageDropzone value={data} onChange={(qr) => save.mutate(qr)} width={600} height={600} />
        </div>
      </Card>
    </div>
  )
}
