/**
 * Sirène d'alarme générée en WebAudio + vibration.
 * start() doit être appelé dans un gestionnaire de clic (exigence iOS/Chrome).
 * Volume plafonné (gain maître 0,25).
 */
const MAX_GAIN = 0.25

let ctx: AudioContext | null = null
let sources: OscillatorNode[] = []
let nodes: AudioNode[] = []
let vibrateTimer: number | null = null

export function startSiren() {
  stopSiren()
  const AC: typeof AudioContext | undefined =
    window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
  if (AC) {
    try {
      const c = new AC()
      void c.resume()
      const t = c.currentTime
      const master = c.createGain()
      master.gain.setValueAtTime(0, t)
      master.gain.linearRampToValueAtTime(MAX_GAIN, t + 0.2)
      const filter = c.createBiquadFilter()
      filter.type = 'lowpass'
      filter.frequency.value = 2800

      // Balayage 600 ↔ 1400 Hz piloté par un LFO.
      const lfo = c.createOscillator()
      lfo.type = 'sine'
      lfo.frequency.value = 0.85
      const lfoDepth = c.createGain()
      lfoDepth.gain.value = 400
      lfo.connect(lfoDepth)

      const a = c.createOscillator()
      a.type = 'sawtooth'
      a.frequency.value = 1000
      const b = c.createOscillator()
      b.type = 'square'
      b.frequency.value = 1006
      const bGain = c.createGain()
      bGain.gain.value = 0.35
      lfoDepth.connect(a.frequency)
      lfoDepth.connect(b.frequency)

      a.connect(filter)
      b.connect(bGain).connect(filter)
      filter.connect(master).connect(c.destination)
      lfo.start(t)
      a.start(t)
      b.start(t)

      ctx = c
      sources = [lfo, a, b]
      nodes = [lfoDepth, bGain, filter, master]
    } catch {
      ctx = null
    }
  }

  if (typeof navigator.vibrate === 'function' && navigator.userActivation?.hasBeenActive !== false) {
    const pulse = () => navigator.vibrate([500, 250])
    pulse()
    vibrateTimer = window.setInterval(pulse, 750)
  }
}

export function stopSiren() {
  if (vibrateTimer != null) {
    window.clearInterval(vibrateTimer)
    vibrateTimer = null
    try {
      navigator.vibrate?.(0)
    } catch {
      /* ignore */
    }
  }
  for (const s of sources) {
    try {
      s.stop()
    } catch {
      /* déjà arrêté */
    }
    s.disconnect()
  }
  for (const n of nodes) n.disconnect()
  sources = []
  nodes = []
  if (ctx) {
    void ctx.close().catch(() => {})
    ctx = null
  }
}

export const isSirenPlaying = () => ctx != null
