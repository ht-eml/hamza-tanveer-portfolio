import { Suspense, useEffect } from 'react'
import { Canvas } from '@react-three/fiber'
import { Physics } from '@react-three/rapier'
import { Experience } from './three/Experience'
import { Intro } from './ui/Intro'
import { HUD } from './ui/HUD'
import { Panel } from './ui/Panel'
import { Plain } from './ui/Plain'
import { useStore } from './store'
import { useKeyboard } from './useKeyboard'
import { setMuted } from './audio'

function Ready() {
  useEffect(() => {
    const s = useStore.getState()
    if (s.phase === 'loading') s.setPhase('intro')
  }, [])
  return null
}

export default function App() {
  useKeyboard()
  const plain = useStore((s) => s.plain)
  const muted = useStore((s) => s.muted)
  useEffect(() => setMuted(muted), [muted])

  if (plain) return <Plain />

  return (
    <>
      <Canvas
        shadows="percentage"
        dpr={[1, 1.75]}
        camera={{ fov: 48, near: 0.1, far: 900, position: [8, 5, -20] }}
        gl={{ antialias: true, powerPreference: 'high-performance' }}
      >
        <Suspense fallback={null}>
          <Physics gravity={[0, -22, 0]}>
            <Experience />
            <Ready />
          </Physics>
        </Suspense>
      </Canvas>
      <Intro />
      <HUD />
      <Panel />
    </>
  )
}
