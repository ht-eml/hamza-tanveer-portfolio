import * as THREE from 'three'
import { asset } from '../paths'

/** Direction the sun sits in (low, ahead-right of the trailhead). */
export const SUN = new THREE.Vector3(0.55, 0.24, 0.8).normalize()

const std = (color: string, extra: THREE.MeshStandardMaterialParameters = {}) =>
  new THREE.MeshStandardMaterial({ color, roughness: 0.92, metalness: 0, ...extra })

export const MAT = {
  horse: std('#6e4023'),
  horseDark: std('#4c2b16'),
  mane: std('#2a1a10'),
  muzzle: std('#8d5c3d'),
  hoof: std('#2b2b2b'),
  leather: std('#8a5a2b'),
  blanket: std('#a8322c'),
  shirt: std('#3e5a7c'),
  vest: std('#4a2e1b'),
  skin: std('#c98c62'),
  hat: std('#4f3320'),
  red: std('#b8322a'),
  jeans: std('#3b4a6b'),
  boot: std('#2e1b10'),
  wood: std('#8b5a2b'),
  woodDark: std('#5e3a1c'),
  woodLight: std('#b8864f'),
  plank: std('#a06a3a'),
  cactus: std('#4e8c3b'),
  cactusDark: std('#3c6e2e'),
  rock: std('#9c7a5c'),
  rockDark: std('#7c5e45'),
  mesa: std('#9a4f36'),
  paper: std('#e8d5a3'),
  paperOld: std('#d9c08a'),
  ink: std('#2b1b10'),
  glass: std('#5c9a5a', { roughness: 0.35 }),
  glassAmber: std('#c27d2c', { roughness: 0.35 }),
  glassBlue: std('#3f7fa6', { roughness: 0.35 }),
  metal: std('#7a7a7e', { metalness: 0.6, roughness: 0.5 }),
  iron: std('#3a3a3c', { metalness: 0.5, roughness: 0.6 }),
  windowLit: new THREE.MeshStandardMaterial({ color: '#ffb347', emissive: '#ff9a2e', emissiveIntensity: 1.8, roughness: 0.6 }),
  lantern: new THREE.MeshStandardMaterial({ color: '#ffd27a', emissive: '#ffb347', emissiveIntensity: 2.2 }),
  flame: new THREE.MeshBasicMaterial({ color: '#ff7a1a', toneMapped: false }),
  flameCore: new THREE.MeshBasicMaterial({ color: '#ffe38a', toneMapped: false }),
  canvas: std('#d9c9a3'),
  hay: std('#d4b24c'),
  tumble: new THREE.MeshStandardMaterial({ color: '#a07c4a', wireframe: true, roughness: 1 }),
  gold: std('#d4a017', { metalness: 0.7, roughness: 0.35 }),
  grass: std('#b5a05a'),
  cloud: new THREE.MeshStandardMaterial({ color: '#f3b1a4', roughness: 1, fog: false }),
}

export const GEO = {
  box: new THREE.BoxGeometry(1, 1, 1),
  sphere: new THREE.SphereGeometry(1, 14, 10),
  cyl: new THREE.CylinderGeometry(1, 1, 1, 14),
  cyl6: new THREE.CylinderGeometry(1, 1, 1, 6),
  cone: new THREE.ConeGeometry(1, 1, 10),
  cone4: new THREE.ConeGeometry(1, 1, 4),
  ico: new THREE.IcosahedronGeometry(1, 1),
  dodeca: new THREE.DodecahedronGeometry(1, 0),
  plane: new THREE.PlaneGeometry(1, 1),
  mesa: new THREE.CylinderGeometry(0.55, 1, 1, 7),
  torus: new THREE.TorusGeometry(1, 0.08, 6, 18),
}

export const FONT = {
  display: asset('/fonts/Rye-Regular.ttf'),
  hand: asset('/fonts/Caveat-Bold.ttf'),
  type: asset('/fonts/SpecialElite-Regular.ttf'),
}

/** Deterministic PRNG so the world is identical on every visit. */
export function mulberry32(seed: number) {
  return function () {
    let t = (seed += 0x6d2b79f5)
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Radial-gradient sprite texture (dust, sun glow). */
export function radialTexture(inner: string, outer: string, size = 128) {
  const c = document.createElement('canvas')
  c.width = c.height = size
  const g = c.getContext('2d')!
  const grd = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2)
  grd.addColorStop(0, inner)
  grd.addColorStop(1, outer)
  g.fillStyle = grd
  g.fillRect(0, 0, size, size)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  return t
}
