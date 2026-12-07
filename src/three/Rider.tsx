import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { RigidBody, CapsuleCollider, useRapier, type RapierRigidBody } from '@react-three/rapier'
import { GEO, MAT, radialTexture } from './materials'
import { input, riderState, teleports, useStore } from '../store'
import { hoof } from '../audio'

const TROT = [0, Math.PI, Math.PI, 0] // FL FR BL BR
const GALLOP = [0, 0.35, Math.PI, Math.PI + 0.35]
const AIR = [-0.6, -0.6, 0.7, 0.7]
const LEG_POS: [number, number][] = [
  [-0.3, 0.62],
  [0.3, 0.62],
  [-0.3, -0.62],
  [0.3, -0.62],
]
const DUST_N = 36
const DUST_LIFE = 0.9

export function Rider() {
  const body = useRef<RapierRigidBody>(null)
  const visual = useRef<THREE.Group>(null)
  const horse = useRef<THREE.Group>(null)
  const head = useRef<THREE.Group>(null)
  const tail = useRef<THREE.Mesh>(null)
  const cowboy = useRef<THREE.Group>(null)
  const legs = useRef<(THREE.Group | null)[]>([])
  const dust = useRef<(THREE.Sprite | null)[]>([])
  const dustLife = useRef(new Float32Array(DUST_N))
  const dustTex = useMemo(() => radialTexture('rgba(226,196,150,0.95)', 'rgba(226,196,150,0)'), [])
  const { world, rapier } = useRapier()
  const ray = useMemo(() => new rapier.Ray({ x: 0, y: 0, z: 0 }, { x: 0, y: -1, z: 0 }), [rapier])

  const heading = useRef(0)
  const speed = useRef(0)
  const phase = useRef(0)
  const beat = useRef(0)
  const emit = useRef(0)
  const grounded = useRef(true)
  const air = useRef(0)
  const wasGrounded = useRef(true)
  const lastVy = useRef(0)

  const spawnDust = (x: number, y: number, z: number, big = false) => {
    for (let i = 0; i < DUST_N; i++) {
      if (dustLife.current[i] <= 0) {
        const sp = dust.current[i]
        if (!sp) return
        dustLife.current[i] = DUST_LIFE * (big ? 1.3 : 1)
        sp.position.set(x + (Math.random() - 0.5) * 1.2, y + 0.2, z + (Math.random() - 0.5) * 1.2)
        sp.scale.setScalar(big ? 1.2 : 0.5)
        sp.visible = true
        return
      }
    }
  }

  useFrame((state, rawDt) => {
    const dt = Math.min(rawDt, 0.05)
    const rb = body.current
    const vis = visual.current
    if (!rb || !vis) return
    const store = useStore.getState()
    const t = state.clock.elapsedTime

    // fell through the world (can happen on the very first frames before the terrain collider exists)
    if (rb.translation().y < -6 && !store.teleport) store.requestTeleport(teleports.start)

    if (store.teleport) {
      const tp = store.teleport
      rb.setTranslation({ x: tp.pos[0], y: tp.pos[1] + 0.4, z: tp.pos[2] }, true)
      rb.setLinvel({ x: 0, y: 0, z: 0 }, true)
      heading.current = tp.heading
      speed.current = 0
      store.requestTeleport(null)
    }

    const playing = store.phase === 'play'
    const joy = input.joy
    let throttle = (input.forward ? 1 : 0) - (input.back ? 1 : 0) - joy.y
    let turn = (input.left ? 1 : 0) - (input.right ? 1 : 0) - joy.x
    throttle = THREE.MathUtils.clamp(throttle, -1, 1)
    turn = THREE.MathUtils.clamp(turn, -1, 1)
    if (!playing) throttle = turn = 0
    const galloping = input.gallop || joy.y < -0.92
    const max = galloping ? 17 : 9
    const target = throttle > 0 ? throttle * max : throttle * 3.5
    const accel = target > speed.current ? (galloping ? 9 : 12) : 18
    speed.current += THREE.MathUtils.clamp(target - speed.current, -accel * dt, accel * dt)
    if (Math.abs(speed.current) < 0.02) speed.current = 0
    const s = Math.abs(speed.current)
    const turnRate = 2.3 * (0.35 + 0.65 * Math.min(s / 9, 1)) * (speed.current < -0.1 ? -1 : 1)
    heading.current += turn * turnRate * dt

    // ground probe
    const pos = rb.translation()
    const vel = rb.linvel()
    ray.origin.x = pos.x
    ray.origin.y = pos.y
    ray.origin.z = pos.z
    const hit = world.castRay(ray, 1.6, true, rapier.QueryFilterFlags.EXCLUDE_SENSORS, undefined, undefined, rb)
    const toi = hit ? ((hit as unknown as { timeOfImpact?: number; toi?: number }).timeOfImpact ?? (hit as unknown as { toi?: number }).toi ?? 9) : 9
    grounded.current = toi < 1.1

    let vy = vel.y
    if (input.jump) {
      input.jump = false
      if (grounded.current && playing) {
        vy = 10
        grounded.current = false
        hoof(1)
      }
    }
    const vx = Math.sin(heading.current) * speed.current
    const vz = Math.cos(heading.current) * speed.current
    rb.setLinvel({ x: vx, y: vy, z: vz }, true)

    // landing burst
    if (grounded.current && !wasGrounded.current && lastVy.current < -4) {
      for (let i = 0; i < 7; i++) spawnDust(pos.x, pos.y - 0.95, pos.z, true)
      hoof(1)
    }
    wasGrounded.current = grounded.current
    lastVy.current = vel.y

    // telemetry
    riderState.x = pos.x
    riderState.y = pos.y - 0.95
    riderState.z = pos.z
    riderState.heading = heading.current
    riderState.speed = s

    // ── animation ──
    vis.rotation.y = heading.current
    const amp = Math.min(s / 6, 1)
    const g = THREE.MathUtils.smoothstep(s, 9.5, 14)
    if (s > 0.3) phase.current += dt * (1.5 + s * 2.2)
    air.current = THREE.MathUtils.damp(air.current, grounded.current ? 0 : 1, 8, dt)
    const ph = phase.current
    legs.current.forEach((leg, i) => {
      if (!leg) return
      const off = THREE.MathUtils.lerp(TROT[i], GALLOP[i], g)
      const run = Math.sin(ph + off) * (0.55 + 0.3 * g) * amp
      const idle = Math.sin(t * 0.8 + i) * 0.02
      leg.rotation.x = THREE.MathUtils.lerp(run + idle, AIR[i], air.current)
    })
    if (horse.current) {
      horse.current.position.y = Math.abs(Math.sin(ph)) * 0.1 * amp + Math.sin(t * 1.1) * 0.012
      horse.current.rotation.x = Math.sin(ph) * 0.09 * g - air.current * 0.18
    }
    if (head.current) head.current.rotation.x = 0.32 + Math.sin(ph) * 0.13 * amp + Math.sin(t * 1.3) * 0.04 - air.current * 0.2
    if (tail.current) {
      tail.current.rotation.z = Math.sin(t * 2.3) * 0.22
      tail.current.rotation.x = 0.55 + s * 0.03
    }
    if (cowboy.current) {
      cowboy.current.position.y = 1.9 + Math.abs(Math.sin(ph + 0.6)) * 0.08 * amp
      cowboy.current.rotation.x = s * 0.018 + air.current * 0.1
      cowboy.current.rotation.z = -turn * 0.08 * amp
    }

    // hoofbeats
    const b = Math.floor(ph / Math.PI)
    if (b !== beat.current) {
      beat.current = b
      if (s > 1 && grounded.current) hoof(Math.min(1, 0.35 + s / 17))
    }

    // dust
    if (s > 3.5 && grounded.current) {
      emit.current += dt * s * 1.6
      while (emit.current > 1) {
        emit.current -= 1
        spawnDust(pos.x - Math.sin(heading.current) * 1.1, pos.y - 0.95, pos.z - Math.cos(heading.current) * 1.1)
      }
    }
    for (let i = 0; i < DUST_N; i++) {
      const sp = dust.current[i]
      if (!sp) continue
      if (dustLife.current[i] > 0) {
        dustLife.current[i] -= dt
        const k = 1 - Math.max(dustLife.current[i], 0) / DUST_LIFE
        sp.scale.setScalar(0.5 + k * 2.2)
        ;(sp.material as THREE.SpriteMaterial).opacity = (1 - k) * 0.55
        sp.position.y += dt * 0.9
        sp.position.x += dt * 0.6
      } else if (sp.visible) sp.visible = false
    }
  })

  return (
    <>
      <RigidBody ref={body} name="rider" colliders={false} position={[0, 1.2, -8]} enabledRotations={[false, false, false]} canSleep={false} ccd linearDamping={0} userData={{ rider: true }}>
        <CapsuleCollider args={[0.5, 0.45]} mass={160} friction={0} restitution={0} />
        <group ref={visual} position={[0, -0.95, 0]}>
          {/* ── HORSE ── */}
          <group ref={horse}>
            <mesh geometry={GEO.box} material={MAT.horse} position={[0, 1.32, 0]} scale={[0.82, 0.78, 1.75]} castShadow />
            <mesh geometry={GEO.sphere} material={MAT.horse} position={[0, 1.34, 0.78]} scale={[0.46, 0.46, 0.5]} castShadow />
            <mesh geometry={GEO.sphere} material={MAT.horse} position={[0, 1.36, -0.82]} scale={[0.46, 0.46, 0.48]} castShadow />
            {/* neck */}
            <group position={[0, 1.6, 0.8]} rotation={[-0.72, 0, 0]}>
              <mesh geometry={GEO.box} material={MAT.horse} position={[0, 0.45, 0]} scale={[0.4, 1.0, 0.5]} castShadow />
              <mesh geometry={GEO.box} material={MAT.mane} position={[0, 0.5, -0.24]} scale={[0.12, 0.95, 0.14]} />
            </group>
            {/* head */}
            <group ref={head} position={[0, 2.36, 1.42]} rotation={[0.32, 0, 0]}>
              <mesh geometry={GEO.box} material={MAT.horse} scale={[0.36, 0.42, 0.72]} castShadow />
              <mesh geometry={GEO.box} material={MAT.muzzle} position={[0, -0.07, 0.42]} scale={[0.3, 0.3, 0.3]} />
              <mesh geometry={GEO.cone} material={MAT.horse} position={[-0.13, 0.32, -0.2]} rotation={[0.2, 0, 0.15]} scale={[0.07, 0.22, 0.07]} />
              <mesh geometry={GEO.cone} material={MAT.horse} position={[0.13, 0.32, -0.2]} rotation={[0.2, 0, -0.15]} scale={[0.07, 0.22, 0.07]} />
              <mesh geometry={GEO.sphere} material={MAT.hoof} position={[-0.17, 0.08, 0.18]} scale={0.05} />
              <mesh geometry={GEO.sphere} material={MAT.hoof} position={[0.17, 0.08, 0.18]} scale={0.05} />
              {/* bridle */}
              <mesh geometry={GEO.box} material={MAT.leather} position={[0, 0, 0.15]} scale={[0.38, 0.05, 0.05]} />
              <mesh geometry={GEO.box} material={MAT.leather} position={[0, -0.1, 0.4]} scale={[0.33, 0.04, 0.04]} />
            </group>
            {/* reins */}
            <mesh geometry={GEO.box} material={MAT.leather} position={[0, 2.1, 0.75]} rotation={[0.6, 0, 0]} scale={[0.02, 0.02, 1.1]} />
            {/* tail */}
            <mesh ref={tail} geometry={GEO.cone} material={MAT.mane} position={[0, 1.6, -1.2]} rotation={[0.55, 0, 0]} scale={[0.14, 1.0, 0.14]} />
            {/* saddle */}
            <mesh geometry={GEO.box} material={MAT.blanket} position={[0, 1.7, -0.05]} scale={[1.02, 0.08, 0.95]} />
            <mesh geometry={GEO.box} material={MAT.leather} position={[0, 1.8, -0.05]} scale={[0.86, 0.18, 0.8]} castShadow />
            <mesh geometry={GEO.box} material={MAT.leather} position={[0, 1.98, -0.42]} scale={[0.5, 0.22, 0.14]} />
            <mesh geometry={GEO.cyl} material={MAT.leather} position={[0, 2.0, 0.36]} scale={[0.06, 0.26, 0.06]} />
          </group>
          {/* legs */}
          {LEG_POS.map(([x, z], i) => (
            <group key={i} ref={(el) => (legs.current[i] = el)} position={[x, 1.15, z]}>
              <mesh geometry={GEO.box} material={MAT.horse} position={[0, -0.32, 0]} scale={[0.22, 0.64, 0.26]} castShadow />
              <mesh geometry={GEO.box} material={MAT.horseDark} position={[0, -0.84, 0]} scale={[0.17, 0.5, 0.2]} castShadow />
              <mesh geometry={GEO.box} material={MAT.hoof} position={[0, -1.11, 0.01]} scale={[0.2, 0.14, 0.24]} />
            </group>
          ))}
          {/* ── COWBOY ── */}
          <group ref={cowboy} position={[0, 1.9, -0.05]}>
            {/* legs */}
            {[-1, 1].map((sx) => (
              <group key={sx} position={[sx * 0.36, 0.05, 0.05]} rotation={[-0.55, 0, sx * 0.25]}>
                <mesh geometry={GEO.box} material={MAT.jeans} position={[0, -0.28, 0]} scale={[0.2, 0.6, 0.22]} castShadow />
                <group position={[0, -0.56, 0]} rotation={[1.0, 0, 0]}>
                  <mesh geometry={GEO.box} material={MAT.jeans} position={[0, -0.25, 0]} scale={[0.18, 0.5, 0.2]} />
                  <mesh geometry={GEO.box} material={MAT.boot} position={[0, -0.52, 0.06]} scale={[0.19, 0.16, 0.34]} />
                </group>
              </group>
            ))}
            {/* torso */}
            <mesh geometry={GEO.box} material={MAT.shirt} position={[0, 0.52, 0]} scale={[0.52, 0.72, 0.34]} castShadow />
            <mesh geometry={GEO.box} material={MAT.vest} position={[0, 0.5, 0]} scale={[0.56, 0.62, 0.38]} />
            <mesh geometry={GEO.box} material={MAT.leather} position={[0, 0.18, 0]} scale={[0.58, 0.08, 0.4]} />
            <mesh geometry={GEO.box} material={MAT.gold} position={[0, 0.18, 0.2]} scale={[0.12, 0.1, 0.03]} />
            <mesh geometry={GEO.box} material={MAT.red} position={[0, 0.88, 0.04]} scale={[0.34, 0.14, 0.32]} />
            {/* arms, reaching for the reins */}
            {[-1, 1].map((sx) => (
              <group key={sx} position={[sx * 0.34, 0.78, 0.02]} rotation={[-1.0, 0, sx * 0.15]}>
                <mesh geometry={GEO.box} material={MAT.shirt} position={[0, -0.26, 0]} scale={[0.15, 0.56, 0.15]} castShadow />
                <mesh geometry={GEO.sphere} material={MAT.skin} position={[0, -0.56, 0]} scale={0.085} />
              </group>
            ))}
            {/* head */}
            <mesh geometry={GEO.sphere} material={MAT.skin} position={[0, 1.14, 0]} scale={0.25} castShadow />
            <mesh geometry={GEO.box} material={MAT.mane} position={[0, 1.04, 0.1]} scale={[0.22, 0.12, 0.2]} />
            {/* hat */}
            <group position={[0, 1.34, 0]} rotation={[0.08, 0, 0]}>
              <mesh geometry={GEO.cyl} material={MAT.hat} scale={[0.52, 0.05, 0.52]} castShadow />
              <mesh geometry={GEO.cyl} material={MAT.hat} position={[0, 0.16, 0]} scale={[0.28, 0.3, 0.28]} castShadow />
              <mesh geometry={GEO.cyl} material={MAT.leather} position={[0, 0.06, 0]} scale={[0.29, 0.06, 0.29]} />
            </group>
          </group>
        </group>
      </RigidBody>
      {/* dust lives in world space */}
      <group>
        {Array.from({ length: DUST_N }, (_, i) => (
          <sprite key={i} ref={(el) => (dust.current[i] = el)} visible={false}>
            <spriteMaterial map={dustTex} transparent depthWrite={false} opacity={0.5} />
          </sprite>
        ))}
      </group>
    </>
  )
}
