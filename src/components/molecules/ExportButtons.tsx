import { useState } from 'react'
import { Button } from '@/components/atoms/Button'
import { buttonStyles } from '@/components/atoms/buttonStyles'
import { Icon } from '@/components/atoms/Icon'
import { Dropdown } from '@/components/molecules/Dropdown'
import { exportExcel, exportPdf, type TableData } from '@/lib/exportTable'
import { cn } from '@/lib/cn'
import { toast } from '@/lib/toast'

const formats = [
  { label: 'Excel', run: exportExcel },
  { label: 'PDF', run: exportPdf },
]

/** Descarga global. "data" se calcula al pulsar. */
export function ExportButtons({ data }: { data: () => TableData }) {
  const [busy, setBusy] = useState(false)

  const download = async (run: (table: TableData) => Promise<void>) => {
    setBusy(true)
    try {
      await run(data())
      toast.success('Archivo descargado')
    } catch {
      toast.error('No se pudo exportar')
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <div className="hidden gap-2 sm:flex">
        {formats.map((f) => (
          <Button key={f.label} variant="secondary" className="gap-2 rounded-full" disabled={busy} onClick={() => download(f.run)}>
            <Icon name="download" /> {f.label}
          </Button>
        ))}
      </div>
      {/* En celular: un solo botón con las opciones. */}
      <div className="sm:hidden">
        <Dropdown label="Descargar" trigger={<Icon name="download" />} triggerClassName={cn(buttonStyles('secondary'), 'size-10 rounded-full p-0!')}>
          {(close) =>
            formats.map((f) => (
              <button
                key={f.label}
                type="button"
                disabled={busy}
                className="flex w-full items-center gap-3 rounded-control px-3 py-2 text-left text-sm font-semibold hover:bg-primary-soft"
                onClick={() => {
                  close()
                  void download(f.run)
                }}
              >
                <Icon name="download" className="size-4 text-primary" /> {f.label}
              </button>
            ))
          }
        </Dropdown>
      </div>
    </>
  )
}
