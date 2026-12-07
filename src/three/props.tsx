import { useEffect, useMemo, useRef, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { RigidBody, CuboidCollider, CylinderCollider, BallCollider, type RapierRigidBody } from '@react-three/rapier'
import { Text, Billboard } from '@react-three/drei'
import { GEO, MAT, FONT } from './materials'
import { useStore } from '../store'
import { clink, thud } from '../audio'

export type V3 = [number, number, number]

const isRider = (o: { rigidBodyObject?: THREE.Object3D | null }) => o.rigidBodyObject?.name === 'rider'

// ───────────────────────── Vegetation & rocks ─────────────────────────

export function Cactus({ position, scale = 1, rotation = 0 }: { position: V3; scale?: number; rotation?: number }) {
  return (
    <group position={position} scale={scale} rotation={[0, rotation, 0]}>
      <RigidBody type="fixed" colliders={false}>
        <CylinderCollider args={[1.4, 0.45]} position={[0, 1.4, 0]} />
      </RigidBody>
      <mesh geometry={GEO.cyl} material={MAT.cactus} position={[0, 1.4, 0]} scale={[0.32, 2.8, 0.32]} castShadow />
      <mesh geometry={GEO.sphere} material={MAT.cactus} position={[0, 2.8, 0]} scale={0.32} castShadow />
      <mesh geometry={GEO.cyl} material={MAT.cactusDark} position={[-0.5, 1.5, 0]} rotation={[0, 0, Math.PI / 2]} scale={[0.22, 0.6, 0.22]} castShadow />
      <mesh geometry={GEO.cyl} material={MAT.cactus} position={[-0.78, 2.0, 0]} scale={[0.22, 1.1, 0.22]} castShadow />
      <mesh geometry={GEO.sphere} material={MAT.cactus} position={[-0.78, 2.55, 0]} scale={0.22} />
      <mesh geometry={GEO.cyl} material={MAT.cactusDark} position={[0.45, 1.0, 0]} rotation={[0, 0, Math.PI / 2]} scale={[0.2, 0.5, 0.2]} castShadow />
      <mesh geometry={GEO.cyl} material={MAT.cactus} position={[0.7, 1.4, 0]} scale={[0.2, 0.9, 0.2]} castShadow />
      <mesh geometry={GEO.sphere} material={MAT.cactus} position={[0.7, 1.85, 0]} scale={0.2} />
    </group>
  )
}

export function Rock({ position, scale = 1, rotation = 0 }: { position: V3; scale?: number; rotation?: number }) {
  const big = scale > 1.1
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      {big && (
        <RigidBody type="fixed" colliders={false}>
          <BallCollider args={[scale * 0.85]} position={[0, scale * 0.3, 0]} />
        </RigidBody>
      )}
      <mesh geometry={GEO.dodeca} material={MAT.rock} position={[0, scale * 0.35, 0]} scale={[scale, scale * 0.7, scale * 0.9]} castShadow receiveShadow />
      <mesh geometry={GEO.dodeca} material={MAT.rockDark} position={[scale * 0.6, scale * 0.15, scale * 0.3]} scale={scale * 0.45} rotation={[0.4, 0.8, 0]} castShadow />
    </group>
  )
}

export function DeadTree({ position, scale = 1, rotation = 0 }: { position: V3; scale?: number; rotation?: number }) {
  return (
    <group position={position} scale={scale} rotation={[0, rotation, 0]}>
      <RigidBody type="fixed" colliders={false}>
        <CylinderCollider args={[2, 0.3]} position={[0, 2, 0]} />
      </RigidBody>
      <mesh geometry={GEO.cyl} material={MAT.woodDark} position={[0, 1.8, 0]} scale={[0.28, 3.6, 0.28]} castShadow />
      <mesh geometry={GEO.cyl} material={MAT.woodDark} position={[0.6, 3.4, 0]} rotation={[0, 0, -0.9]} scale={[0.14, 1.8, 0.14]} castShadow />
      <mesh geometry={GEO.cyl} material={MAT.woodDark} position={[-0.5, 3.0, 0.2]} rotation={[0.3, 0, 0.8]} scale={[0.12, 1.5, 0.12]} castShadow />
      <mesh geometry={GEO.cyl} material={MAT.woodDark} position={[0.2, 4.1, -0.3]} rotation={[0.7, 0, -0.3]} scale={[0.09, 1.1, 0.09]} castShadow />
    </group>
  )
}

export function Mesa({ position, scale, rotation = 0 }: { position: V3; scale: V3; rotation?: number }) {
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      <mesh geometry={GEO.mesa} material={MAT.mesa} position={[0, scale[1] / 2 - 6, 0]} scale={scale} />
      <mesh geometry={GEO.mesa} material={MAT.rockDark} position={[scale[0] * 0.55, scale[1] * 0.2 - 6, scale[2] * 0.2]} scale={[scale[0] * 0.5, scale[1] * 0.45, scale[2] * 0.5]} rotation={[0, 0.7, 0]} />
    </group>
  )
}

// ───────────────────────── Structures ─────────────────────────

/** Fence line from `from` to `to` (y ignored). Jumpable fences are low. */
export function Fence({ from, to, low = false }: { from: V3; to: V3; low?: boolean }) {
  const dx = to[0] - from[0], dz = to[2] - from[2]
  const len = Math.hypot(dx, dz)
  const ang = Math.atan2(dx, dz)
  const posts = Math.max(2, Math.round(len / 2.5) + 1)
  const h = low ? 0.9 : 1.4
  return (
    <group position={[from[0], from[1], from[2]]} rotation={[0, ang, 0]}>
      <RigidBody type="fixed" colliders={false}>
        <CuboidCollider args={[0.15, h / 2, len / 2]} position={[0, h / 2, len / 2]} />
      </RigidBody>
      {Array.from({ length: posts }, (_, i) => (
        <mesh key={i} geometry={GEO.box} material={MAT.woodDark} position={[0, h / 2, (i * len) / (posts - 1)]} scale={[0.18, h, 0.18]} castShadow />
      ))}
      <mesh geometry={GEO.box} material={MAT.wood} position={[0, h * 0.78, len / 2]} scale={[0.08, 0.14, len]} castShadow />
      <mesh geometry={GEO.box} material={MAT.wood} position={[0, h * 0.4, len / 2]} scale={[0.08, 0.14, len]} castShadow />
    </group>
  )
}

export function Windmill({ position }: { position: V3 }) {
  const blades = useRef<THREE.Group>(null)
  useFrame((_, dt) => {
    if (blades.current) blades.current.rotation.z += dt * 1.1
  })
  return (
    <group position={position}>
      <RigidBody type="fixed" colliders={false}>
        <CuboidCollider args={[1.6, 5, 1.6]} position={[0, 5, 0]} />
      </RigidBody>
      {[[1, 1], [-1, 1], [1, -1], [-1, -1]].map(([sx, sz], i) => (
        <mesh key={i} geometry={GEO.box} material={MAT.woodDark} position={[sx * 0.9, 4.5, sz * 0.9]} rotation={[sz * 0.12, 0, -sx * 0.12]} scale={[0.16, 9.2, 0.16]} castShadow />
      ))}
      {[2.5, 5.5, 8].map((y, i) => (
        <group key={i}>
          <mesh geometry={GEO.box} material={MAT.wood} position={[0, y, 0]} scale={[2.2 - y * 0.12, 0.1, 0.1]} />
          <mesh geometry={GEO.box} material={MAT.wood} position={[0, y, 0]} scale={[0.1, 0.1, 2.2 - y * 0.12]} />
        </group>
      ))}
      <mesh geometry={GEO.box} material={MAT.wood} position={[0, 9.2, 0]} scale={[1.6, 0.2, 1.6]} castShadow />
      <mesh geometry={GEO.box} material={MAT.metal} position={[0, 9.7, 0.3]} scale={[0.5, 0.5, 1.4]} castShadow />
      <group ref={blades} position={[0, 9.7, 1.1]}>
        <mesh geometry={GEO.cyl} material={MAT.iron} rotation={[Math.PI / 2, 0, 0]} scale={[0.35, 0.3, 0.35]} />
        {Array.from({ length: 10 }, (_, i) => (
          <mesh key={i} geometry={GEO.box} material={MAT.metal} rotation={[0, 0, (i / 10) * Math.PI * 2]} position={[Math.cos((i / 10) * Math.PI * 2) * 1.3, Math.sin((i / 10) * Math.PI * 2) * 1.3, 0]} scale={[2.2, 0.55, 0.04]} castShadow />
        ))}
        <mesh geometry={GEO.box} material={MAT.metal} position={[0, 0, -0.9]} rotation={[0, 0, 0]} scale={[0.08, 0.08, 1.8]} />
      </group>
      <mesh geometry={GEO.box} material={MAT.metal} position={[0, 9.7, -1.6]} scale={[0.06, 1.2, 0.9]} castShadow />
    </group>
  )
}

export function WaterTower({ position }: { position: V3 }) {
  return (
    <group position={position}>
      <RigidBody type="fixed" colliders={false}>
        <CylinderCollider args={[5, 2.6]} position={[0, 5, 0]} />
      </RigidBody>
      {[[1, 1], [-1, 1], [1, -1], [-1, -1]].map(([sx, sz], i) => (
        <mesh key={i} geometry={GEO.box} material={MAT.woodDark} position={[sx * 1.6, 3, sz * 1.6]} rotation={[sz * 0.1, 0, -sx * 0.1]} scale={[0.22, 6.2, 0.22]} castShadow />
      ))}
      <mesh geometry={GEO.box} material={MAT.wood} position={[0, 2.6, 0]} scale={[3.4, 0.12, 0.12]} />
      <mesh geometry={GEO.box} material={MAT.wood} position={[0, 2.6, 0]} scale={[0.12, 0.12, 3.4]} />
      <mesh geometry={GEO.cyl} material={MAT.plank} position={[0, 7.4, 0]} scale={[2.4, 3, 2.4]} castShadow />
      <mesh geometry={GEO.torus} material={MAT.iron} position={[0, 6.4, 0]} rotation={[Math.PI / 2, 0, 0]} scale={2.45} />
      <mesh geometry={GEO.torus} material={MAT.iron} position={[0, 8.4, 0]} rotation={[Math.PI / 2, 0, 0]} scale={2.45} />
      <mesh geometry={GEO.cone} material={MAT.woodDark} position={[0, 9.8, 0]} scale={[2.8, 1.8, 2.8]} castShadow />
    </group>
  )
}

export function Lantern({ position }: { position: V3 }) {
  return (
    <group position={position}>
      <mesh geometry={GEO.cyl} material={MAT.iron} position={[0, 1.7, 0]} scale={[0.08, 3.4, 0.08]} castShadow />
      <mesh geometry={GEO.box} material={MAT.iron} position={[0, 3.45, 0]} scale={[0.5, 0.08, 0.5]} />
      <mesh geometry={GEO.box} material={MAT.lantern} position={[0, 3.15, 0]} scale={[0.32, 0.5, 0.32]} />
      <pointLight color="#ffb347" intensity={14} distance={11} decay={2} position={[0, 3.1, 0]} />
    </group>
  )
}

export function HayBale({ position, rotation = 0 }: { position: V3; rotation?: number }) {
  return (
    <RigidBody type="fixed" colliders={false} position={position} rotation={[0, rotation, 0]}>
      <CuboidCollider args={[0.9, 0.55, 0.6]} position={[0, 0.55, 0]} />
      <mesh geometry={GEO.box} material={MAT.hay} position={[0, 0.55, 0]} scale={[1.8, 1.1, 1.2]} castShadow receiveShadow />
      <mesh geometry={GEO.box} material={MAT.woodDark} position={[-0.5, 0.55, 0]} scale={[0.08, 1.14, 1.24]} />
      <mesh geometry={GEO.box} material={MAT.woodDark} position={[0.5, 0.55, 0]} scale={[0.08, 1.14, 1.24]} />
    </RigidBody>
  )
}

export function Tent({ position, rotation = 0 }: { position: V3; rotation?: number }) {
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      <RigidBody type="fixed" colliders={false}>
        <CuboidCollider args={[1.6, 1.1, 1.6]} position={[0, 1.1, 0]} />
      </RigidBody>
      <mesh geometry={GEO.box} material={MAT.canvas} position={[-0.9, 1.1, 0]} rotation={[0, 0, 0.72]} scale={[0.08, 2.8, 3.2]} castShadow />
      <mesh geometry={GEO.box} material={MAT.canvas} position={[0.9, 1.1, 0]} rotation={[0, 0, -0.72]} scale={[0.08, 2.8, 3.2]} castShadow />
      <mesh geometry={GEO.cone4} material={MAT.canvas} position={[0, 1.0, -1.55]} rotation={[0, Math.PI / 4, 0]} scale={[1.6, 2.1, 1.6]} />
      <mesh geometry={GEO.cyl} material={MAT.woodDark} position={[0, 1.05, 1.6]} scale={[0.07, 2.1, 0.07]} />
    </group>
  )
}

export function Campfire({ position }: { position: V3 }) {
  const flames = useRef<THREE.Group>(null)
  const light = useRef<THREE.PointLight>(null)
  useFrame((state) => {
    const t = state.clock.elapsedTime
    if (flames.current) {
      flames.current.children.forEach((c, i) => {
        const s = 1 + Math.sin(t * 9 + i * 2.1) * 0.18 + Math.sin(t * 13.7 + i) * 0.08
        c.scale.set(s, 1 + Math.sin(t * 11 + i * 1.7) * 0.25, s)
        c.rotation.y = t * (1.5 + i * 0.4)
      })
    }
    if (light.current) light.current.intensity = 26 + Math.sin(t * 12) * 5 + Math.sin(t * 31) * 3
  })
  return (
    <group position={position}>
      {Array.from({ length: 8 }, (_, i) => (
        <mesh key={i} geometry={GEO.dodeca} material={MAT.rockDark} position={[Math.cos((i / 8) * Math.PI * 2) * 1.1, 0.15, Math.sin((i / 8) * Math.PI * 2) * 1.1]} scale={0.28} />
      ))}
      <mesh geometry={GEO.cyl} material={MAT.woodDark} position={[0, 0.2, 0]} rotation={[0, 0.4, Math.PI / 2]} scale={[0.14, 1.4, 0.14]} castShadow />
      <mesh geometry={GEO.cyl} material={MAT.woodDark} position={[0, 0.2, 0]} rotation={[0, 2.5, Math.PI / 2]} scale={[0.14, 1.4, 0.14]} castShadow />
      <mesh geometry={GEO.cyl} material={MAT.woodDark} position={[0, 0.34, 0]} rotation={[0, 1.4, Math.PI / 2]} scale={[0.13, 1.3, 0.13]} castShadow />
      <group ref={flames} position={[0, 0.3, 0]}>
        <mesh geometry={GEO.cone} material={MAT.flame} position={[0, 0.6, 0]} scale={[0.55, 1.3, 0.55]} />
        <mesh geometry={GEO.cone} material={MAT.flameCore} position={[0, 0.4, 0]} scale={[0.3, 0.8, 0.3]} />
        <mesh geometry={GEO.cone} material={MAT.flame} position={[0.2, 0.4, 0.1]} scale={[0.3, 0.9, 0.3]} />
      </group>
      <pointLight ref={light} color="#ff9a3c" intensity={26} distance={16} decay={2} position={[0, 1.2, 0]} castShadow shadow-mapSize={[512, 512]} />
      {/* log seats */}
      {[[2.4, 0.6], [-2.2, 1.0], [0.4, -2.5]].map(([x, z], i) => (
        <RigidBody key={i} type="fixed" colliders={false} position={[x, 0, z]} rotation={[0, i * 1.1, 0]}>
          <CuboidCollider args={[0.9, 0.3, 0.3]} position={[0, 0.3, 0]} />
          <mesh geometry={GEO.cyl} material={MAT.wood} position={[0, 0.3, 0]} rotation={[0, 0, Math.PI / 2]} scale={[0.3, 1.8, 0.3]} castShadow />
        </RigidBody>
      ))}
    </group>
  )
}

// ───────────────────────── Physics toys ─────────────────────────

export function Barrel({ position }: { position: V3 }) {
  const hit = useRef(false)
  return (
    <RigidBody
      colliders={false}
      position={position}
      linearDamping={0.4}
      angularDamping={0.6}
      onCollisionEnter={({ other }) => {
        if (isRider(other) && !hit.current) {
          hit.current = true
          thud()
          useStore.getState().knockBarrel()
        }
      }}
    >
      <CylinderCollider args={[0.6, 0.5]} mass={22} friction={0.8} />
      <mesh geometry={GEO.cyl} material={MAT.wood} scale={[0.5, 1.2, 0.5]} castShadow receiveShadow />
      <mesh geometry={GEO.cyl} material={MAT.iron} position={[0, 0.38, 0]} scale={[0.53, 0.08, 0.53]} />
      <mesh geometry={GEO.cyl} material={MAT.iron} position={[0, -0.38, 0]} scale={[0.53, 0.08, 0.53]} />
    </RigidBody>
  )
}

export function Crate({ position, size = 1 }: { position: V3; size?: number }) {
  return (
    <RigidBody colliders={false} position={position} linearDamping={0.5} angularDamping={0.8}>
      <CuboidCollider args={[size / 2, size / 2, size / 2]} mass={12} friction={0.9} />
      <mesh geometry={GEO.box} material={MAT.woodLight} scale={size} castShadow receiveShadow />
      <mesh geometry={GEO.box} material={MAT.woodDark} scale={[size * 1.02, size * 0.12, size * 1.02]} />
      <mesh geometry={GEO.box} material={MAT.woodDark} scale={[size * 0.12, size * 1.02, size * 1.02]} />
    </RigidBody>
  )
}

export function Tumbleweed({ position, seed = 0 }: { position: V3; seed?: number }) {
  const rb = useRef<RapierRigidBody>(null)
  useFrame((state, dt) => {
    const b = rb.current
    if (!b) return
    const t = state.clock.elapsedTime
    const gust = 0.5 + Math.sin(t * 0.37 + seed) * 0.5
    b.applyImpulse({ x: (2.2 + gust * 2.5) * dt, y: 0, z: Math.sin(t * 0.5 + seed * 2) * 0.9 * dt }, true)
    const p = b.translation()
    if (p.x > 105 || p.y < -20) {
      b.setTranslation({ x: -100, y: 1.5, z: (Math.sin(seed * 13.3 + t) * 0.5 + 0.5) * 120 - 40 }, true)
      b.setLinvel({ x: 0, y: 0, z: 0 }, true)
    }
  })
  return (
    <RigidBody ref={rb} colliders={false} position={position} restitution={0.45} linearDamping={0.15} angularDamping={0.3} ccd>
      <BallCollider args={[0.7]} mass={1.2} friction={0.9} />
      <mesh geometry={GEO.ico} material={MAT.tumble} scale={0.7} />
      <mesh geometry={GEO.ico} material={MAT.tumble} scale={0.62} rotation={[0.9, 0.4, 1.2]} />
      <mesh geometry={GEO.ico} material={MAT.tumble} scale={0.5} rotation={[2.1, 1.4, 0.3]} />
    </RigidBody>
  )
}

const GLASS = [MAT.glass, MAT.glassAmber, MAT.glassBlue]

/** A skill bottle: tips over when the rider barrels through it. */
export function Bottle({ position, label, index }: { position: V3; label: string; index: number }) {
  const rb = useRef<RapierRigidBody>(null)
  const [hit, setHit] = useState(false)
  const start = useMemo(() => new THREE.Vector3(...position), [position])
  const frame = useRef(index % 6)
  const born = useRef(-1)
  useFrame((state) => {
    if (hit) return
    if (born.current < 0) born.current = state.clock.elapsedTime
    if (state.clock.elapsedTime - born.current < 2) return
    frame.current++
    if (frame.current % 6 !== 0) return
    const b = rb.current
    if (!b) return
    const q = b.rotation()
    const upY = 1 - 2 * (q.x * q.x + q.z * q.z)
    const p = b.translation()
    if (upY < 0.55 || Math.hypot(p.x - start.x, p.z - start.z) > 1.6) {
      setHit(true)
      clink()
      useStore.getState().hitSkill(label)
    }
  })
  const mat = GLASS[index % GLASS.length]
  return (
    <group>
      <RigidBody ref={rb} colliders={false} position={position} linearDamping={0.3} angularDamping={0.4}>
        <CylinderCollider args={[0.5, 0.3]} mass={2} friction={0.9} restitution={0.05} />
        <mesh geometry={GEO.cyl} material={mat} position={[0, -0.12, 0]} scale={[0.26, 0.76, 0.26]} castShadow />
        <mesh geometry={GEO.cyl} material={mat} position={[0, 0.38, 0]} scale={[0.12, 0.3, 0.12]} castShadow />
        <mesh geometry={GEO.cyl} material={MAT.paperOld} position={[0, -0.1, 0]} scale={[0.272, 0.32, 0.272]} />
      </RigidBody>
      <Billboard position={[position[0], position[1] + 1.25, position[2]]}>
        <Text font={FONT.display} fontSize={0.34} color={hit ? '#9bd36b' : '#fff2cc'} outlineWidth={0.025} outlineColor="#2b1b10" anchorX="center" anchorY="middle">
          {hit ? `✓ ${label}` : label}
        </Text>
      </Billboard>
    </group>
  )
}

// ───────────────────────── Signage ─────────────────────────

export function Signpost({ position, rotation = 0, arrows }: { position: V3; rotation?: number; arrows: { text: string; dir: 1 | -1; y: number }[] }) {
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      <mesh geometry={GEO.box} material={MAT.woodDark} position={[0, 1.6, 0]} scale={[0.2, 3.2, 0.2]} castShadow />
      {arrows.map((a, i) => (
        <group key={i} position={[a.dir * 0.75, a.y, 0]}>
          <mesh geometry={GEO.box} material={MAT.wood} scale={[1.9, 0.42, 0.1]} castShadow />
          <mesh geometry={GEO.cone4} material={MAT.wood} position={[a.dir * 1.05, 0, 0]} rotation={[0, Math.PI / 4, a.dir * -Math.PI / 2]} scale={[0.3, 0.3, 0.3]} />
          <Text font={FONT.display} fontSize={0.2} color="#f5e6bf" anchorX="center" anchorY="middle" position={[0, 0, 0.06]}>
            {a.text}
          </Text>
        </group>
      ))}
    </group>
  )
}

export function Arch({ position, text }: { position: V3; text: string }) {
  return (
    <group position={position}>
      <RigidBody type="fixed" colliders={false}>
        <CuboidCollider args={[0.3, 3, 0.3]} position={[-5, 3, 0]} />
        <CuboidCollider args={[0.3, 3, 0.3]} position={[5, 3, 0]} />
      </RigidBody>
      <mesh geometry={GEO.box} material={MAT.woodDark} position={[-5, 3, 0]} scale={[0.45, 6, 0.45]} castShadow />
      <mesh geometry={GEO.box} material={MAT.woodDark} position={[5, 3, 0]} scale={[0.45, 6, 0.45]} castShadow />
      <mesh geometry={GEO.box} material={MAT.wood} position={[0, 6.2, 0]} scale={[11, 1.1, 0.3]} castShadow />
      <mesh geometry={GEO.box} material={MAT.woodDark} position={[0, 6.2, 0]} scale={[11.2, 0.12, 0.34]} />
      <Text font={FONT.display} fontSize={0.62} color="#f5e6bf" anchorX="center" anchorY="middle" position={[0, 6.2, -0.17]} rotation={[0, Math.PI, 0]}>
        {text}
      </Text>
      <Text font={FONT.display} fontSize={0.62} color="#f5e6bf" anchorX="center" anchorY="middle" position={[0, 6.2, 0.17]}>
        {text}
      </Text>
      <mesh geometry={GEO.sphere} material={MAT.hoof} position={[0, 7.1, 0]} scale={[0.5, 0.5, 0.5]} />
      <mesh geometry={GEO.cone} material={MAT.hoof} position={[0, 7.5, 0]} scale={[0.35, 0.6, 0.35]} />
    </group>
  )
}

/** A little hand-painted hint floating in the world. */
export function Hint({ position, text, rotation = 0, size = 0.55 }: { position: V3; text: string; rotation?: number; size?: number }) {
  return (
    <Text font={FONT.hand} fontSize={size} color="#fff6e0" outlineWidth={0.03} outlineColor="#3b2314" anchorX="center" anchorY="middle" position={position} rotation={[-Math.PI / 2, 0, rotation]} maxWidth={18} textAlign="center">
      {text}
    </Text>
  )
}

/** Painted trail arrow on the ground. */
export function GroundArrow({ position, rotation = 0 }: { position: V3; rotation?: number }) {
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#f5e6bf', roughness: 1, transparent: true, opacity: 0.55 }), [])
  return (
    <group position={[position[0], position[1] + 0.03, position[2]]} rotation={[-Math.PI / 2, 0, -rotation]}>
      <mesh geometry={GEO.plane} material={mat} position={[0, -0.4, 0]} scale={[0.5, 1.4, 1]} />
      <mesh geometry={GEO.plane} material={mat} position={[0, 0.5, 0]} rotation={[0, 0, Math.PI / 4]} scale={[1.1, 1.1, 1]} />
    </group>
  )
}

const activeZones: string[] = []

/** Zone trigger: a box the rider enters to open a panel. */
export function Zone({ id, position, size, rotation = 0 }: { id: string; position: V3; size: V3; rotation?: number }) {
  const setZone = useStore((s) => s.setZone)
  return (
    <RigidBody type="fixed" colliders={false} position={position} rotation={[0, rotation, 0]}>
      <CuboidCollider
        args={[size[0] / 2, size[1] / 2, size[2] / 2]}
        sensor
        onIntersectionEnter={({ other }) => {
          if (!isRider(other)) return
          if (!activeZones.includes(id)) activeZones.push(id)
          setZone(id)
        }}
        onIntersectionExit={({ other }) => {
          if (!isRider(other)) return
          const i = activeZones.indexOf(id)
          if (i >= 0) activeZones.splice(i, 1)
          if (useStore.getState().zone === id) setZone(activeZones.length ? activeZones[activeZones.length - 1] : null)
        }}
      />
    </RigidBody>
  )
}

export function useFlicker(ref: React.RefObject<THREE.PointLight | null>, base: number, amount: number) {
  useFrame((state) => {
    if (ref.current) ref.current.intensity = base + Math.sin(state.clock.elapsedTime * 7) * amount
  })
}

export { useEffect }
