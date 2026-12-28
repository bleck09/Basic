import { Link } from 'react-router'
import { buttonStyles } from '@/components/atoms/buttonStyles'

interface Props {
  code: string
  title: string
  message: string
  backTo?: string
  backLabel?: string
}

/** Base para 404, sin acceso y errores. */
export function StatusPage({ code, title, message, backTo = '/', backLabel = 'Ir al inicio' }: Props) {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3 p-6 text-center">
      <p className="text-6xl font-bold text-primary">{code}</p>
      <h1 className="text-2xl font-semibold">{title}</h1>
      <p className="text-muted">{message}</p>
      <Link to={backTo} className={buttonStyles()}>
        {backLabel}
      </Link>
    </div>
  )
}
