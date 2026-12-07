import { RigidBody, CuboidCollider } from '@react-three/rapier'
import { Text } from '@react-three/drei'
import { GEO, MAT, FONT } from './materials'
import { Zone, type V3 } from './props'
import * as THREE from 'three'
import { useMemo } from 'react'

type Props = {
  position: V3
  rotation?: number
  width?: number
  depth?: number
  height?: number
  color: string
  trim?: string
  sign: string
  subtitle?: string
  zone: string
  crown?: 'flat' | 'step' | 'peak'
  windows?: number
  balcony?: boolean
}

/** Classic false-front western storefront. Local +z is the front. */
export function Building({ position, rotation = 0, width: w = 10, depth: d = 8, height: h = 5, color, trim = '#f1e4c3', sign, subtitle, zone, crown = 'step', windows = 2, balcony = false }: Props) {
  const wall = useMemo(() => new THREE.MeshStandardMaterial({ color, roughness: 0.95 }), [color])
  const trimMat = useMemo(() => new THREE.MeshStandardMaterial({ color: trim, roughness: 0.9 }), [trim])
  const frontZ = d / 2
  const fh = h + 1.6
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      <RigidBody type="fixed" colliders={false}>
        <CuboidCollider args={[w / 2 + 0.3, h / 2, d / 2 + 0.3]} position={[0, h / 2, 0]} />
        <CuboidCollider args={[w / 2 + 0.6, 0.1, 1.45]} position={[0, h * 0.62, frontZ + 1.4]} />
        <CuboidCollider args={[w / 2 + 0.3, (fh - h) / 2 + 0.5, 0.15]} position={[0, h + (fh - h) / 2, frontZ + 0.15]} />
        {/* porch posts */}
        <CuboidCollider args={[0.15, 1.5, 0.15]} position={[-w / 2 + 0.4, 1.5, frontZ + 2.2]} />
        <CuboidCollider args={[0.15, 1.5, 0.15]} position={[w / 2 - 0.4, 1.5, frontZ + 2.2]} />
      </RigidBody>
      {/* body */}
      <mesh geometry={GEO.box} material={wall} position={[0, h / 2, 0]} scale={[w, h, d]} castShadow receiveShadow />
      {/* roof slope */}
      <mesh geometry={GEO.box} material={MAT.woodDark} position={[0, h + 0.15, -0.6]} rotation={[0.12, 0, 0]} scale={[w + 0.4, 0.3, d + 0.6]} castShadow />
      {/* false front */}
      <mesh geometry={GEO.box} material={wall} position={[0, fh / 2, frontZ + 0.15]} scale={[w + 0.6, fh, 0.3]} castShadow />
      {crown === 'step' && <mesh geometry={GEO.box} material={wall} position={[0, fh + 0.4, frontZ + 0.15]} scale={[w * 0.55, 0.8, 0.3]} castShadow />}
      {crown === 'peak' && <mesh geometry={GEO.cone4} material={wall} position={[0, fh + 0.6, frontZ + 0.15]} rotation={[0, Math.PI / 4, 0]} scale={[(w + 0.6) * 0.72, 1.2, 0.3]} castShadow />}
      {/* trim lines */}
      <mesh geometry={GEO.box} material={trimMat} position={[0, fh - 0.08, frontZ + 0.32]} scale={[w + 0.7, 0.16, 0.08]} />
      <mesh geometry={GEO.box} material={trimMat} position={[0, h * 0.62 + 0.2, frontZ + 0.32]} scale={[w + 0.7, 0.16, 0.08]} />
      <mesh geometry={GEO.box} material={trimMat} position={[-w / 2 - 0.25, fh / 2, frontZ + 0.32]} scale={[0.16, fh, 0.08]} />
      <mesh geometry={GEO.box} material={trimMat} position={[w / 2 + 0.25, fh / 2, frontZ + 0.32]} scale={[0.16, fh, 0.08]} />
      {/* sign board */}
      <mesh geometry={GEO.box} material={MAT.woodDark} position={[0, h + 0.75, frontZ + 0.4]} scale={[w * 0.82, 1.15, 0.12]} castShadow />
      <mesh geometry={GEO.box} material={trimMat} position={[0, h + 0.75, frontZ + 0.42]} scale={[w * 0.82 + 0.1, 1.25, 0.06]} />
      <Text font={FONT.display} fontSize={Math.min(0.62, (w * 0.75) / Math.max(6, sign.length * 0.62))} color="#f7e9c4" anchorX="center" anchorY="middle" position={[0, h + 0.78, frontZ + 0.48]}>
        {sign}
      </Text>
      {subtitle && (
        <Text font={FONT.type} fontSize={0.3} color="#3b2314" anchorX="center" anchorY="middle" position={[0, h * 0.62 + 0.5, frontZ + 0.36]}>
          {subtitle}
        </Text>
      )}
      {/* door */}
      <mesh geometry={GEO.box} material={MAT.woodDark} position={[0, 1.2, frontZ + 0.33]} scale={[1.5, 2.4, 0.08]} />
      <mesh geometry={GEO.box} material={MAT.windowLit} position={[0, 1.9, frontZ + 0.36]} scale={[1.1, 0.6, 0.04]} />
      {/* windows */}
      {Array.from({ length: windows }, (_, i) => {
        const x = ((i + 1) / (windows + 1) - 0.5) * w * 1.3 * (windows === 1 ? 0 : 1) + (windows === 1 ? w * 0.3 : 0)
        return (
          <group key={i} position={[x, 1.9, frontZ + 0.33]}>
            <mesh geometry={GEO.box} material={MAT.woodDark} scale={[1.5, 1.7, 0.08]} />
            <mesh geometry={GEO.box} material={MAT.windowLit} scale={[1.2, 1.4, 0.06]} position={[0, 0, 0.02]} />
          </group>
        )
      })}
      {/* porch */}
      <mesh geometry={GEO.box} material={MAT.plank} position={[0, 0.07, frontZ + 1.3]} scale={[w + 1, 0.14, 2.6]} receiveShadow />
      <mesh geometry={GEO.box} material={MAT.woodDark} position={[0, h * 0.62, frontZ + 1.4]} rotation={[0.08, 0, 0]} scale={[w + 1.2, 0.14, 2.9]} castShadow />
      <mesh geometry={GEO.box} material={MAT.woodDark} position={[-w / 2 + 0.4, h * 0.31, frontZ + 2.2]} scale={[0.22, h * 0.62, 0.22]} castShadow />
      <mesh geometry={GEO.box} material={MAT.woodDark} position={[w / 2 - 0.4, h * 0.31, frontZ + 2.2]} scale={[0.22, h * 0.62, 0.22]} castShadow />
      {balcony && <mesh geometry={GEO.box} material={MAT.woodDark} position={[0, h * 0.62 + 0.55, frontZ + 2.75]} scale={[w + 1.2, 0.9, 0.08]} />}
      {/* porch lantern */}
      <mesh geometry={GEO.box} material={MAT.lantern} position={[w / 2 - 0.4, h * 0.62 - 0.5, frontZ + 2.2]} scale={[0.22, 0.34, 0.22]} />
      <pointLight color="#ffb347" intensity={10} distance={9} decay={2} position={[w / 2 - 0.4, h * 0.62 - 0.5, frontZ + 2.4]} />
      {/* trigger on the porch + street in front */}
      <Zone id={zone} position={[0, 1.5, frontZ + 3.2]} size={[w + 2, 3, 5]} />
    </group>
  )
}
