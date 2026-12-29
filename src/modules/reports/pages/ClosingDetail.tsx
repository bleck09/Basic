import { DetailList } from '@/components/molecules/DetailList'
import { Modal } from '@/components/organisms/Modal'
import { shortDate } from '@/lib/dates'
import { money } from '@/lib/money'
import { result, type Closing } from '../types'

/** Todo lo que se anotó al cerrar la caja de un día. */
export function ClosingDetail({ closing: c, onClose }: { closing: Closing; onClose: () => void }) {
  const hour = new Date(c.createdAt).toLocaleTimeString('es', { hour: '2-digit', minute: '2-digit' })
  return (
    <Modal title={shortDate(c.date)} icon="dollar" onClose={onClose}>
      <DetailList
        items={[
          { icon: 'user', label: 'Cerró', value: `${c.seller} · ${hour}` },
          { icon: 'trend', label: 'Vendido', value: money(c.total) },
          { icon: 'dollar', label: 'Cobrado en efectivo', value: money(c.cash) },
          { icon: 'qr', label: 'Cobrado por QR', value: money(c.qr) },
          ...(c.credit !== undefined ? [{ icon: 'user' as const, label: 'Fiado', value: money(c.credit) }] : []),
          { icon: 'box', label: 'Se abrió con', value: money(c.opening) },
          { icon: 'file', label: 'Gastos', value: c.out ? `${money(c.out)}${c.note ? ` · ${c.note}` : ''}` : money(0) },
          { icon: 'check', label: 'Contado', value: `${money(c.counted)} · ${result(c.difference)}` },
          ...(c.left !== undefined
            ? [
                { icon: 'box' as const, label: 'Quedó en caja', value: money(c.left) },
                { icon: 'bag' as const, label: 'Se llevó en efectivo', value: money(c.taken ?? 0) },
              ]
            : []),
        ]}
      />
    </Modal>
  )
}
