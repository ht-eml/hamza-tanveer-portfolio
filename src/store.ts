import { create } from 'zustand'

export type Phase = 'loading' | 'intro' | 'play'

/** Raw input state, written by keyboard/joystick, read every frame by the rider. */
export const input = {
  forward: false,
  back: false,
  left: false,
  right: false,
  gallop: false,
  jump: false,
  joy: { x: 0, y: 0 },
}

/** Rider telemetry shared with camera/lights without React re-renders. */
export const riderState = { x: 0, y: 0, z: -8, heading: 0, speed: 0 }

export type Teleport = { pos: [number, number, number]; heading: number }

export const teleports: Record<string, Teleport> = {
  start: { pos: [0, 1, -8], heading: 0 },
  about: { pos: [-17, 1, 24], heading: 0 },
  experience: { pos: [0, 1, 24], heading: 0 },
  awards: { pos: [17, 1, 24], heading: 0 },
  contact: { pos: [-17, 1, 21], heading: Math.PI },
  education: { pos: [17, 1, 21], heading: Math.PI },
  projects: { pos: [0, 1, 20], heading: Math.PI },
  skills: { pos: [36, 1, 24], heading: Math.PI / 2 },
  campfire: { pos: [-33, 1, 13], heading: -2.0 },
}

interface State {
  phase: Phase
  setPhase: (p: Phase) => void
  zone: string | null
  setZone: (z: string | null) => void
  dismissed: string | null
  dismiss: () => void
  reopen: () => void
  muted: boolean
  toggleMute: () => void
  plain: boolean
  setPlain: (b: boolean) => void
  skillsHit: string[]
  hitSkill: (s: string) => void
  teleport: Teleport | null
  requestTeleport: (t: Teleport | null) => void
  barrelsKnocked: number
  knockBarrel: () => void
}

export const useStore = create<State>((set, get) => ({
  phase: 'loading',
  setPhase: (phase) => set({ phase }),
  zone: null,
  setZone: (zone) => {
    if (zone !== get().zone) set({ zone, dismissed: null })
  },
  dismissed: null,
  dismiss: () => set({ dismissed: get().zone }),
  reopen: () => set({ dismissed: null }),
  muted: false,
  toggleMute: () => set({ muted: !get().muted }),
  plain: false,
  setPlain: (plain) => set({ plain }),
  skillsHit: [],
  hitSkill: (s) => {
    if (!get().skillsHit.includes(s)) set({ skillsHit: [...get().skillsHit, s] })
  },
  teleport: null,
  requestTeleport: (teleport) => set({ teleport }),
  barrelsKnocked: 0,
  knockBarrel: () => set({ barrelsKnocked: get().barrelsKnocked + 1 }),
}))

export const isTouch = typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches

// debug handles for the dev console
if (import.meta.env.DEV) Object.assign(window as unknown as Record<string, unknown>, { __store: useStore, __rider: riderState, __input: input })
