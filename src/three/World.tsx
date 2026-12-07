import { useMemo } from 'react'
import { Text } from '@react-three/drei'
import { RigidBody, CuboidCollider } from '@react-three/rapier'
import { GEO, MAT, FONT, mulberry32 } from './materials'
import { groundHeight, trailDistance } from './Ground'
import { Building } from './Building'
import { Arch, Barrel, Bottle, Cactus, Campfire, Crate, DeadTree, Fence, GroundArrow, HayBale, Hint, Lantern, Mesa, Rock, Signpost, Tent, Tumbleweed, WaterTower, Windmill, Zone, type V3 } from './props'
import { profile } from '../data/profile'

const EXCLUDE: [number, number, number, number][] = [
  [-32, 32, 0, 48], // town
  [28, 62, 6, 42], // range
  [-54, -26, -8, 22], // campfire
  [-12, 12, -24, 8], // spawn
  [20, 36, -30, -14], // windmill
  [-34, -18, 38, 54], // water tower
]
function excluded(x: number, z: number) {
  if (trailDistance(x, z) < 5) return true
  return EXCLUDE.some(([x1, x2, z1, z2]) => x >= x1 && x <= x2 && z >= z1 && z <= z2)
}

function BoardSign({ position, rotation = 0, text, sub }: { position: V3; rotation?: number; text: string; sub?: string }) {
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      <mesh geometry={GEO.box} material={MAT.woodDark} position={[-2.2, 1.6, 0]} scale={[0.22, 3.2, 0.22]} castShadow />
      <mesh geometry={GEO.box} material={MAT.woodDark} position={[2.2, 1.6, 0]} scale={[0.22, 3.2, 0.22]} castShadow />
      <mesh geometry={GEO.box} material={MAT.wood} position={[0, 2.6, 0]} scale={[5.2, 1.3, 0.12]} castShadow />
      <Text font={FONT.display} fontSize={0.5} color="#f7e9c4" anchorX="center" anchorY="middle" position={[0, 2.75, 0.08]}>
        {text}
      </Text>
      {sub && (
        <Text font={FONT.hand} fontSize={0.36} color="#ffe9b0" anchorX="center" anchorY="middle" position={[0, 2.3, 0.08]}>
          {sub}
        </Text>
      )}
    </group>
  )
}

function WantedBoard() {
  const projects = profile.projects
  const spacing = 2.7
  const width = projects.length * spacing + 1
  const x0 = -((projects.length - 1) * spacing) / 2
  const r = mulberry32(5)
  return (
    <group position={[0, 0, 9.5]}>
      <RigidBody type="fixed" colliders={false}>
        <CuboidCollider args={[width / 2, 2, 0.4]} position={[0, 2, -0.3]} />
      </RigidBody>
      {/* board */}
      <mesh geometry={GEO.box} material={MAT.woodDark} position={[0, 2.3, -0.3]} scale={[width, 3.4, 0.3]} castShadow receiveShadow />
      <mesh geometry={GEO.box} material={MAT.wood} position={[0, 4.25, -0.3]} scale={[width + 0.6, 0.5, 0.6]} castShadow />
      {Array.from({ length: Math.ceil(width / 4) + 1 }, (_, i) => (
        <mesh key={i} geometry={GEO.box} material={MAT.woodDark} position={[-width / 2 + i * 4, 2.2, -0.3]} scale={[0.3, 4.4, 0.5]} castShadow />
      ))}
      <Text font={FONT.display} fontSize={0.55} color="#f7e9c4" anchorX="center" anchorY="middle" position={[0, 4.27, 0.02]}>
        WANTED — PROJECTS
      </Text>
      {projects.map((p, i) => {
        const x = x0 + i * spacing
        const tilt = (r() - 0.5) * 0.12
        return (
          <group key={p.slug} position={[x, 2.15, -0.12]} rotation={[0, 0, tilt]}>
            <mesh geometry={GEO.plane} material={i % 2 ? MAT.paper : MAT.paperOld} scale={[2.2, 2.9, 1]} />
            <mesh geometry={GEO.sphere} material={MAT.iron} position={[0, 1.35, 0.01]} scale={0.05} />
            <Text font={FONT.display} fontSize={0.36} color="#2b1b10" anchorX="center" anchorY="middle" position={[0, 1.1, 0.01]}>
              WANTED
            </Text>
            <Text font={FONT.display} fontSize={0.2} color="#2b1b10" anchorX="center" anchorY="middle" position={[0, 0.55, 0.01]} maxWidth={2} textAlign="center" lineHeight={1.1}>
              {p.title}
            </Text>
            <mesh geometry={GEO.plane} material={MAT.ink} position={[0, 0.1, 0.005]} scale={[1.6, 0.02, 1]} />
            <Text font={FONT.type} fontSize={0.13} color="#3b2314" anchorX="center" anchorY="middle" position={[0, -0.25, 0.01]} maxWidth={1.9} textAlign="center" lineHeight={1.2}>
              {p.wanted}
            </Text>
            <Text font={FONT.display} fontSize={0.15} color="#8a2a1a" anchorX="center" anchorY="middle" position={[0, -0.85, 0.01]} maxWidth={2} textAlign="center">
              {`REWARD\n${p.reward}`}
            </Text>
            <Zone id={`project:${p.slug}`} position={[0, -0.6, 3.1]} size={[spacing - 0.1, 3, 5.4]} />
          </group>
        )
      })}
      <Hint position={[0, 0.02, 4.8]} text="ride up to a poster" rotation={0} size={0.6} />
    </group>
  )
}

function ShootingRange() {
  const skills = profile.skills
  const half = Math.ceil(skills.length / 2)
  return (
    <group>
      <BoardSign position={[38, 0, 30]} rotation={-Math.PI / 2} text="SHOOTIN' RANGE" sub="ride through the bottles" />
      <Fence from={[53, 0, 10]} to={[53, 0, 40]} />
      <Fence from={[34, 0, 40]} to={[53, 0, 40]} />
      <Fence from={[34, 0, 10]} to={[53, 0, 10]} />
      {skills.map((s, i) => {
        const row = i < half ? 0 : 1
        const idx = row === 0 ? i : i - half
        const count = row === 0 ? half : skills.length - half
        const z = 25 - ((idx - (count - 1) / 2) * 2.3)
        const x = 43.5 + row * 4
        return <Bottle key={s.name} label={s.name} index={i} position={[x, 0.52, z]} />
      })}
      <Barrel position={[50, 0.7, 13]} />
      <Barrel position={[50, 0.7, 37]} />
      <Zone id="skills" position={[45, 1.5, 25]} size={[20, 3, 30]} />
      <GroundArrow position={[33, 0, 23]} rotation={-Math.PI / 2} />
    </group>
  )
}

function CampSite() {
  return (
    <group>
      <Campfire position={[-42, 0, 8]} />
      <Tent position={[-47, 0, 3]} rotation={0.9} />
      <Tent position={[-38, 0, 1.5]} rotation={-0.6} />
      <BoardSign position={[-36, 0, 14]} rotation={0.9} text="CAMPFIRE TALES" sub="what folks say about me" />
      <Crate position={[-45.5, 0.5, 11]} />
      <Crate position={[-44.5, 1.6, 11.2]} size={0.9} />
      <Zone id="campfire" position={[-42, 1.5, 8]} size={[11, 3, 11]} />
      <DeadTree position={[-50, 0, 12]} scale={1.2} rotation={0.5} />
    </group>
  )
}

export function World() {
  const scatter = useMemo(() => {
    const r = mulberry32(2024)
    const cacti: { p: V3; s: number; rot: number }[] = []
    const rocks: { p: V3; s: number; rot: number }[] = []
    const trees: { p: V3; s: number; rot: number }[] = []
    let guard = 0
    while (cacti.length < 70 && guard++ < 4000) {
      const x = (r() - 0.5) * 240, z = (r() - 0.5) * 220 + 15
      if (excluded(x, z)) continue
      cacti.push({ p: [x, groundHeight(x, z), z], s: 0.7 + r() * 0.8, rot: r() * 6.28 })
    }
    guard = 0
    while (rocks.length < 60 && guard++ < 4000) {
      const x = (r() - 0.5) * 250, z = (r() - 0.5) * 230 + 15
      if (excluded(x, z)) continue
      rocks.push({ p: [x, groundHeight(x, z) - 0.1, z], s: 0.5 + r() * 1.6, rot: r() * 6.28 })
    }
    guard = 0
    while (trees.length < 14 && guard++ < 4000) {
      const x = (r() - 0.5) * 240, z = (r() - 0.5) * 220 + 15
      if (excluded(x, z)) continue
      trees.push({ p: [x, groundHeight(x, z), z], s: 0.8 + r() * 0.7, rot: r() * 6.28 })
    }
    const mesas = Array.from({ length: 20 }, (_, i) => {
      const a = (i / 20) * Math.PI * 2 + (r() - 0.5) * 0.25
      const rad = 170 + r() * 30
      const x = Math.cos(a) * rad, z = Math.sin(a) * rad + 15
      return { p: [x, groundHeight(x, z), z] as V3, s: [18 + r() * 22, 22 + r() * 26, 16 + r() * 20] as V3, rot: r() * 6.28 }
    })
    return { cacti, rocks, trees, mesas }
  }, [])

  return (
    <group>
      {/* ── trailhead ── */}
      <Arch position={[0, 0, 5]} text="TANVEER GULCH" />
      <Signpost position={[-7, 0, -3]} rotation={0.25} arrows={[{ text: 'TOWN', dir: 1, y: 2.75 }, { text: "SHOOTIN' RANGE", dir: 1, y: 2.25 }, { text: 'CAMPFIRE', dir: -1, y: 1.75 }]} />
      <Hint position={[0, 0.02, -12]} text="W ride  ·  A D turn  ·  Shift gallop" rotation={Math.PI} size={0.8} />
      <Hint position={[0, 0.02, -17]} text="jump the fence ↓" rotation={Math.PI} size={0.6} />
      <Fence from={[-9, 0, -20]} to={[9, 0, -20]} low />
      <GroundArrow position={[0, 0, 0]} rotation={0} />
      <GroundArrow position={[0, 0, 14]} rotation={0} />
      <Lantern position={[6.5, 0, -1]} />

      {/* ── town: north row (fronts face south) ── */}
      <Building position={[-17, 0, 37]} rotation={Math.PI} width={12} depth={9} height={6} color="#b64a3a" trim="#f3e2b8" sign="SALOON" subtitle="About me" zone="about" crown="step" windows={3} balcony />
      <Building position={[0, 0, 37]} rotation={Math.PI} width={10} depth={8} height={5} color="#d9b270" trim="#5e3a1c" sign="SHERIFF" subtitle="Experience" zone="experience" crown="peak" windows={2} />
      <Building position={[17, 0, 37]} rotation={Math.PI} width={10} depth={8} height={5.6} color="#6f7f8f" trim="#f3e2b8" sign="BANK" subtitle="Awards & certificates" zone="awards" crown="flat" windows={2} />
      {/* ── town: south row (fronts face north) ── */}
      <Building position={[-17, 0, 9]} rotation={0} width={9} depth={7} height={4.6} color="#5f8a7a" trim="#f3e2b8" sign="TELEGRAPH" subtitle="Contact" zone="contact" crown="step" windows={1} />
      <WantedBoard />
      <Building position={[17, 0, 9]} rotation={0} width={9} depth={7} height={4.8} color="#c9a36a" trim="#8a2a1a" sign="SCHOOL HOUSE" subtitle="Education" zone="education" crown="peak" windows={2} />

      <Lantern position={[-9, 0, 17]} />
      <Lantern position={[9, 0, 17]} />
      <Lantern position={[-9, 0, 29]} />
      <Lantern position={[9, 0, 29]} />
      <Hint position={[0, 0.02, 23]} text="main street" rotation={Math.PI} size={0.9} />

      {/* saloon barrels — knock 'em over */}
      <Barrel position={[-25, 0.7, 31]} />
      <Barrel position={[-25.5, 0.7, 29.4]} />
      <Barrel position={[-24.2, 0.7, 32.6]} />
      <Barrel position={[-24.8, 1.9, 30.2]} />
      <Hint position={[-25, 0.02, 26]} text="barrels: free to knock over" rotation={Math.PI} size={0.55} />
      <Crate position={[-9.5, 0.5, 33.5]} />
      <Crate position={[-8.5, 0.5, 34.3]} size={0.8} />
      <Crate position={[-9.2, 1.5, 33.8]} size={0.8} />
      <HayBale position={[25, 0, 34]} rotation={0.3} />
      <HayBale position={[25.6, 0, 32]} rotation={-0.4} />
      <HayBale position={[25.3, 1.1, 33]} rotation={0.1} />
      <Fence from={[-26, 0, 10]} to={[-26, 0, 16]} />
      <Fence from={[26, 0, 10]} to={[26, 0, 16]} />

      <ShootingRange />
      <CampSite />
      <Windmill position={[28, 0, -22]} />
      <WaterTower position={[-26, 0, 46]} />
      <Fence from={[-30, 0, 44]} to={[-22, 0, 50]} low />

      {Array.from({ length: 6 }, (_, i) => (
        <Tumbleweed key={i} seed={i * 1.7} position={[-70 - i * 9, 1.5, -30 + i * 17]} />
      ))}

      {scatter.cacti.map((c, i) => (
        <Cactus key={`c${i}`} position={c.p} scale={c.s} rotation={c.rot} />
      ))}
      {scatter.rocks.map((c, i) => (
        <Rock key={`r${i}`} position={c.p} scale={c.s} rotation={c.rot} />
      ))}
      {scatter.trees.map((c, i) => (
        <DeadTree key={`t${i}`} position={c.p} scale={c.s} rotation={c.rot} />
      ))}
      {scatter.mesas.map((m, i) => (
        <Mesa key={`m${i}`} position={m.p} scale={m.s} rotation={m.rot} />
      ))}
    </group>
  )
}
