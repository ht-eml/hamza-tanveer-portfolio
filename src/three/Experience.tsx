import { useEffect, useRef, useState } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { Sky } from './Sky'
import { Ground } from './Ground'
import { World } from './World'
import { Rider } from './Rider'
import { FollowCamera } from './FollowCamera'
import { SUN } from './materials'
import { riderState } from '../store'

function Lights() {
  const light = useRef<THREE.DirectionalLight>(null)
  const { scene } = useThree()
  useEffect(() => {
    const l = light.current
    if (!l) return
    scene.add(l.target)
    return () => {
      scene.remove(l.target)
    }
  }, [scene])
  useFrame(() => {
    const l = light.current
    if (!l) return
    const r = riderState
    l.position.set(r.x + SUN.x * 70, SUN.y * 70 + 10, r.z + SUN.z * 70)
    l.target.position.set(r.x, 0, r.z)
    l.target.updateMatrixWorld()
  })
  return (
    <>
      <hemisphereLight args={['#9c7fe0', '#b07a4a', 1.05]} />
      {/* soft fill from behind the camera so the rider isn't a silhouette against the sunset */}
      <directionalLight position={[-40, 30, -60]} intensity={1.1} color="#c9b4ff" />
      <directionalLight
        ref={light}
        color="#ffb070"
        intensity={2.6}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-48}
        shadow-camera-right={48}
        shadow-camera-top={48}
        shadow-camera-bottom={-48}
        shadow-camera-near={1}
        shadow-camera-far={220}
        shadow-bias={-0.0004}
        shadow-normalBias={0.04}
      />
    </>
  )
}

export function Experience() {
  // mount the rider a beat after the terrain so its collider exists before the horse lands
  const [ready, setReady] = useState(false)
  useEffect(() => {
    const t = setTimeout(() => setReady(true), 350)
    return () => clearTimeout(t)
  }, [])
  return (
    <>
      <fogExp2 attach="fog" args={['#e2a070', 0.0038]} />
      <Sky />
      <Lights />
      <Ground />
      <World />
      {ready && <Rider />}
      <FollowCamera />
    </>
  )
}
