// Sonidos generados por el navegador: no hace falta ningún archivo.
let context: AudioContext | undefined

/** Se llama al tocar el botón: el celular solo deja sonar lo que empieza con un toque. */
export function primeSound() {
  context ??= window.AudioContext && new AudioContext()
  void context?.resume()
}

/** Dos notas que suben: "salió bien". */
export function successSound() {
  if (!context) return
  const start = context.currentTime
  for (const [i, frequency] of [880, 1320].entries()) {
    const tone = context.createOscillator()
    const volume = context.createGain()
    const at = start + i * 0.12
    tone.frequency.value = frequency
    volume.gain.setValueAtTime(0.25, at)
    volume.gain.exponentialRampToValueAtTime(0.001, at + 0.25)
    tone.connect(volume).connect(context.destination)
    tone.start(at)
    tone.stop(at + 0.25)
  }
}
