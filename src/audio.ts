// Tiny synthesised soundscape: hoofbeats, wind and a few clinks. No audio files.
let ctx: AudioContext | null = null
let master: GainNode | null = null
let noiseBuffer: AudioBuffer | null = null
let muted = false

function ensure() {
  if (ctx) return ctx
  const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
  ctx = new AC()
  master = ctx.createGain()
  master.gain.value = muted ? 0 : 0.9
  master.connect(ctx.destination)
  const len = ctx.sampleRate * 2
  noiseBuffer = ctx.createBuffer(1, len, ctx.sampleRate)
  const d = noiseBuffer.getChannelData(0)
  for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1
  startWind()
  return ctx
}

export function initAudio() {
  const c = ensure()
  if (c.state === 'suspended') void c.resume()
}

export function setMuted(m: boolean) {
  muted = m
  if (ctx && master) master.gain.setTargetAtTime(m ? 0 : 0.9, ctx.currentTime, 0.05)
}

function startWind() {
  if (!ctx || !master || !noiseBuffer) return
  const src = ctx.createBufferSource()
  src.buffer = noiseBuffer
  src.loop = true
  const lp = ctx.createBiquadFilter()
  lp.type = 'lowpass'
  lp.frequency.value = 320
  const g = ctx.createGain()
  g.gain.value = 0.035
  const lfo = ctx.createOscillator()
  lfo.frequency.value = 0.11
  const lfoGain = ctx.createGain()
  lfoGain.gain.value = 0.02
  lfo.connect(lfoGain).connect(g.gain)
  src.connect(lp).connect(g).connect(master)
  src.start()
  lfo.start()
}

/** One hoof hitting dirt. */
export function hoof(strength = 1) {
  if (!ctx || !master || !noiseBuffer || muted) return
  const t = ctx.currentTime
  const src = ctx.createBufferSource()
  src.buffer = noiseBuffer
  src.playbackRate.value = 0.6 + Math.random() * 0.3
  const lp = ctx.createBiquadFilter()
  lp.type = 'lowpass'
  lp.frequency.setValueAtTime(900, t)
  lp.frequency.exponentialRampToValueAtTime(120, t + 0.09)
  const g = ctx.createGain()
  g.gain.setValueAtTime(0.0001, t)
  g.gain.exponentialRampToValueAtTime(0.5 * strength, t + 0.006)
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.11)
  // low thump
  const osc = ctx.createOscillator()
  osc.frequency.setValueAtTime(110, t)
  osc.frequency.exponentialRampToValueAtTime(45, t + 0.1)
  const og = ctx.createGain()
  og.gain.setValueAtTime(0.0001, t)
  og.gain.exponentialRampToValueAtTime(0.35 * strength, t + 0.005)
  og.gain.exponentialRampToValueAtTime(0.0001, t + 0.12)
  src.connect(lp).connect(g).connect(master)
  osc.connect(og).connect(master)
  src.start(t)
  src.stop(t + 0.15)
  osc.start(t)
  osc.stop(t + 0.15)
}

/** Glass bottle clink. */
export function clink() {
  if (!ctx || !master || muted) return
  const t = ctx.currentTime
  const o = ctx.createOscillator()
  o.type = 'sine'
  const f = 1800 + Math.random() * 900
  o.frequency.setValueAtTime(f, t)
  o.frequency.exponentialRampToValueAtTime(f * 0.7, t + 0.25)
  const g = ctx.createGain()
  g.gain.setValueAtTime(0.0001, t)
  g.gain.exponentialRampToValueAtTime(0.25, t + 0.004)
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.3)
  o.connect(g).connect(master)
  o.start(t)
  o.stop(t + 0.32)
}

/** Wooden thud (barrels). */
export function thud() {
  if (!ctx || !master || !noiseBuffer || muted) return
  const t = ctx.currentTime
  const o = ctx.createOscillator()
  o.frequency.setValueAtTime(160, t)
  o.frequency.exponentialRampToValueAtTime(60, t + 0.15)
  const g = ctx.createGain()
  g.gain.setValueAtTime(0.0001, t)
  g.gain.exponentialRampToValueAtTime(0.4, t + 0.005)
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.2)
  o.connect(g).connect(master)
  o.start(t)
  o.stop(t + 0.22)
}

/** Short whinny-ish chirp for the intro button. */
export function yeehaw() {
  if (!ctx || !master || muted) return
  const t = ctx.currentTime
  const o = ctx.createOscillator()
  o.type = 'triangle'
  o.frequency.setValueAtTime(440, t)
  o.frequency.exponentialRampToValueAtTime(880, t + 0.12)
  o.frequency.exponentialRampToValueAtTime(520, t + 0.3)
  const g = ctx.createGain()
  g.gain.setValueAtTime(0.0001, t)
  g.gain.exponentialRampToValueAtTime(0.18, t + 0.02)
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.35)
  o.connect(g).connect(master)
  o.start(t)
  o.stop(t + 0.4)
}
