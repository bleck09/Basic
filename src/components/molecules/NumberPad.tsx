const keys = ['7', '8', '9', '4', '5', '6', '1', '2', '3', '.', '0', '⌫']

/** Teclado de números propio para celular: el campo que se llena usa inputMode="none". */
export function NumberPad({ onKey, decimal = true }: { onKey: (key: string) => void; decimal?: boolean }) {
  return (
    <div role="group" aria-label="Teclado de números" className="grid grid-cols-3 gap-1.5 select-none">
      {keys.map((key) => (
        <button
          key={key}
          type="button"
          aria-label={key === '⌫' ? 'Borrar' : key}
          disabled={key === '.' && !decimal}
          // Sin esto el campo pierde el foco al tocar la tecla.
          onPointerDown={(e) => e.preventDefault()}
          onClick={() => onKey(key)}
          className="h-12 touch-manipulation rounded-control bg-bg text-2xl font-bold text-text transition active:bg-primary-soft disabled:opacity-30"
        >
          {key}
        </button>
      ))}
    </div>
  )
}
