import { useEffect, useState } from 'react'

/** Vuelve a dibujar cada minuto, para lo que depende de la hora. */
export function useEveryMinute() {
  const [, setTick] = useState(0)
  useEffect(() => {
    const timer = setInterval(() => setTick((n) => n + 1), 60_000)
    return () => clearInterval(timer)
  }, [])
}
