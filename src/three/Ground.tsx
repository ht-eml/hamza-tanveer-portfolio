import { useLayoutEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { RigidBody, CuboidCollider } from '@react-three/rapier'
import { GEO, MAT, mulberry32 } from './materials'

export const WORLD = 440

/** Dirt trails: segments [x1,z1,x2,z2]. */
const TRAILS: [number, number, number, number][] = [
  [0, -30, 0, 19],
  [-34, 23, 34, 23],
  [34, 23, 60, 24],
  [-34, 23, -44, 8],
  [0, 23, 0, 31],
  [-17, 23, -17, 31],
  [17, 23, 17, 31],
  [-17, 15, -17, 23],
  [17, 15, 17, 23],
  [0, 15, 0, 23],
]

function hash(x: number, y: number) {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453
  return s - Math.floor(s)
}
function noise(x: number, y: number) {
  const xi = Math.floor(x), yi = Math.floor(y)
  const xf = x - xi, yf = y - yi
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf)
  const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1)
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v
}
/** Gentle dunes far from town, flat near it. Props use this to sit on the terrain. */
export function groundHeight(x: number, z: number) {
  const far = THREE.MathUtils.smoothstep(Math.hypot(x, z - 15), 70, 140)
  return (noise(x * 0.02, z * 0.02) - 0.5) * 6 * far
}
export function trailDistance(x: number, z: number) {
  let td = 1e9
  for (const s of TRAILS) td = Math.min(td, segDist(x, z, s))
  return td
}
function segDist(px: number, pz: number, s: [number, number, number, number]) {
  const [x1, z1, x2, z2] = s
  const dx = x2 - x1, dz = z2 - z1
  const l2 = dx * dx + dz * dz
  let t = l2 === 0 ? 0 : ((px - x1) * dx + (pz - z1) * dz) / l2
  t = Math.max(0, Math.min(1, t))
  const cx = x1 + t * dx, cz = z1 + t * dz
  return Math.hypot(px - cx, pz - cz)
}

export function Ground() {
  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(WORLD, WORLD, 150, 150)
    g.rotateX(-Math.PI / 2)
    const pos = g.attributes.position
    const colors = new Float32Array(pos.count * 3)
    const sandA = new THREE.Color('#d3a166')
    const sandB = new THREE.Color('#b8864f')
    const sandC = new THREE.Color('#e0b57a')
    const trail = new THREE.Color('#9a6b42')
    const tmp = new THREE.Color()
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), z = pos.getZ(i)
      const n1 = noise(x * 0.045 + 10, z * 0.045 + 10)
      const n2 = noise(x * 0.25, z * 0.25)
      tmp.copy(sandA).lerp(sandB, n1).lerp(sandC, n2 * 0.35)
      let td = 1e9
      for (const s of TRAILS) td = Math.min(td, segDist(x, z, s))
      const t = 1 - THREE.MathUtils.smoothstep(td, 1.5, 4.5 + n2 * 1.5)
      tmp.lerp(trail, t * 0.85)
      pos.setY(i, groundHeight(x, z))
      colors[i * 3] = tmp.r
      colors[i * 3 + 1] = tmp.g
      colors[i * 3 + 2] = tmp.b
    }
    g.setAttribute('color', new THREE.BufferAttribute(colors, 3))
    g.computeVertexNormals()
    return g
  }, [])

  return (
    <group>
      <RigidBody type="fixed" colliders="trimesh" friction={1}>
        <mesh geometry={geo} receiveShadow>
          <meshStandardMaterial vertexColors roughness={1} metalness={0} />
        </mesh>
      </RigidBody>
      <RigidBody type="fixed" colliders={false}>
        {/* invisible corral so nobody rides off the edge of the world */}
        <CuboidCollider args={[1, 10, 110]} position={[110, 5, 10]} />
        <CuboidCollider args={[1, 10, 110]} position={[-110, 5, 10]} />
        <CuboidCollider args={[110, 10, 1]} position={[0, 5, 120]} />
        <CuboidCollider args={[110, 10, 1]} position={[0, 5, -100]} />
      </RigidBody>
      <Scatter />
    </group>
  )
}

/** Pebbles and dry grass tufts, instanced. */
function Scatter() {
  const pebbles = useRef<THREE.InstancedMesh>(null)
  const grass = useRef<THREE.InstancedMesh>(null)
  const N1 = 500, N2 = 420
  useLayoutEffect(() => {
    const r = mulberry32(99)
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), p = new THREE.Vector3(), s = new THREE.Vector3()
    const e = new THREE.Euler()
    for (let i = 0; i < N1; i++) {
      p.set((r() - 0.5) * 260, 0, (r() - 0.5) * 220 + 15)
      p.y = groundHeight(p.x, p.z) + 0.05
      e.set(r() * 3, r() * 3, r() * 3)
      q.setFromEuler(e)
      const sc = 0.12 + r() * 0.3
      s.set(sc, sc * 0.6, sc)
      m.compose(p, q, s)
      pebbles.current!.setMatrixAt(i, m)
    }
    pebbles.current!.instanceMatrix.needsUpdate = true
    for (let i = 0; i < N2; i++) {
      p.set((r() - 0.5) * 260, 0, (r() - 0.5) * 220 + 15)
      p.y = groundHeight(p.x, p.z) + 0.25
      e.set((r() - 0.5) * 0.4, r() * 3, (r() - 0.5) * 0.4)
      q.setFromEuler(e)
      const sc = 0.5 + r() * 0.8
      s.set(0.18 * sc, 0.6 * sc, 0.18 * sc)
      m.compose(p, q, s)
      grass.current!.setMatrixAt(i, m)
    }
    grass.current!.instanceMatrix.needsUpdate = true
  }, [])
  return (
    <>
      <instancedMesh ref={pebbles} args={[GEO.dodeca, MAT.rockDark, N1]} frustumCulled={false} />
      <instancedMesh ref={grass} args={[GEO.cone4, MAT.grass, N2]} frustumCulled={false} />
    </>
  )
}
