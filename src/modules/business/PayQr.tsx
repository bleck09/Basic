import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router'
import { getPayQr } from './businessApi'

/** El QR del negocio en grande, para que el cliente lo escanee al pagar. */
export function PayQr() {
  const { data, isPending, isError } = useQuery({ queryKey: ['pay-qr'], queryFn: getPayQr })

  if (isPending) return <p className="text-center text-sm text-muted">Cargando el QR…</p>
  if (isError) return <p className="text-center text-sm text-danger">No se pudo cargar el QR.</p>
  if (!data)
    return (
      <p className="text-center text-sm text-muted">
        Sin QR todavía.{' '}
        <Link to="/app/negocio" className="font-bold text-primary">
          Subirlo en Negocio
        </Link>
      </p>
    )
  return <img src={data} alt="QR para pagar" className="mx-auto w-full max-w-64 rounded-card border border-border bg-on-primary p-2" />
}
