import { useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { useRapier } from '@react-three/rapier'
import * as THREE from 'three'
import { riderState, useStore } from '../store'

export function FollowCamera() {
  const { camera } = useThree()
  const { world, rapier } = useRapier()
  const pos = useRef(new THREE.Vector3(10, 6, -22))
  const look = useRef(new THREE.Vector3(0, 1.5, -8))
  const desired = useRef(new THREE.Vector3())
  const target = useRef(new THREE.Vector3())
  const dir = useRef(new THREE.Vector3())
  const ray = useMemo(() => new rapier.Ray({ x: 0, y: 0, z: 0 }, { x: 0, y: 0, z: 1 }), [rapier])
  if (import.meta.env.DEV) (window as unknown as Record<string, unknown>).__cam = camera

  useFrame((state, dt) => {
    const d = Math.min(dt, 0.05)
    const r = riderState
    const phase = useStore.getState().phase
    if (phase !== 'play') {
      const t = state.clock.elapsedTime * 0.16
      desired.current.set(r.x + Math.sin(t) * 11, r.y + 3.6, r.z + Math.cos(t) * 11)
      // on wide screens the poster sits left, so frame the horse on the right
      const wide = state.size.width > 900 ? 3.2 : 0
      target.current.set(r.x - Math.cos(t) * wide, r.y + 1.7, r.z + Math.sin(t) * wide)
    } else {
      const dist = 9.5 + r.speed * 0.16
      const h = 5.2 + r.speed * 0.07
      desired.current.set(r.x - Math.sin(r.heading) * dist, r.y + h, r.z - Math.cos(r.heading) * dist)
      target.current.set(r.x + Math.sin(r.heading) * 2.5, r.y + 1.6, r.z + Math.cos(r.heading) * 2.5)
    }

    // keep the camera out of walls: probe from the rider's head toward the desired spot
    dir.current.copy(desired.current).sub(target.current)
    const len = dir.current.length()
    dir.current.normalize()
    ray.origin.x = r.x
    ray.origin.y = r.y + 1.8
    ray.origin.z = r.z
    ray.dir.x = dir.current.x
    ray.dir.y = dir.current.y
    ray.dir.z = dir.current.z
    const hit = world.castRay(ray, len, true, rapier.QueryFilterFlags.EXCLUDE_SENSORS | rapier.QueryFilterFlags.EXCLUDE_DYNAMIC)
    if (hit) {
      const toi = (hit as unknown as { timeOfImpact?: number; toi?: number }).timeOfImpact ?? (hit as unknown as { toi: number }).toi
      const safe = Math.max(toi - 0.6, 2.2)
      desired.current.set(r.x + dir.current.x * safe, r.y + 1.8 + dir.current.y * safe, r.z + dir.current.z * safe)
    }

    pos.current.lerp(desired.current, 1 - Math.exp(-(hit ? 9 : 4.5) * d))
    look.current.lerp(target.current, 1 - Math.exp(-7 * d))
    camera.position.copy(pos.current)
    camera.lookAt(look.current)
  })
  return null
}
