import { useEffect } from 'react'
import { input, teleports, useStore } from './store'

const map: Record<string, keyof typeof input | 'jump'> = {
  KeyW: 'forward',
  ArrowUp: 'forward',
  KeyS: 'back',
  ArrowDown: 'back',
  KeyA: 'left',
  ArrowLeft: 'left',
  KeyD: 'right',
  ArrowRight: 'right',
  ShiftLeft: 'gallop',
  ShiftRight: 'gallop',
  Space: 'jump',
}

export function useKeyboard() {
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.tagName === 'INPUT') return
      const k = map[e.code]
      if (k) {
        ;(input as unknown as Record<string, boolean>)[k] = true
        e.preventDefault()
        if (useStore.getState().phase === 'intro') useStore.getState().setPhase('play')
      }
      if (e.code === 'KeyR') useStore.getState().requestTeleport(teleports.start)
      if (e.code === 'Escape') useStore.getState().dismiss()
      if (e.code === 'KeyE' || e.code === 'Enter') useStore.getState().reopen()
      if (e.code === 'KeyM') useStore.getState().toggleMute()
    }
    const up = (e: KeyboardEvent) => {
      const k = map[e.code]
      if (k) (input as unknown as Record<string, boolean>)[k] = false
    }
    const blur = () => {
      input.forward = input.back = input.left = input.right = input.gallop = input.jump = false
    }
    window.addEventListener('keydown', down)
    window.addEventListener('keyup', up)
    window.addEventListener('blur', blur)
    return () => {
      window.removeEventListener('keydown', down)
      window.removeEventListener('keyup', up)
      window.removeEventListener('blur', blur)
    }
  }, [])
}
