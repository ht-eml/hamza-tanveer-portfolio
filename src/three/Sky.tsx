import { useMemo } from 'react'
import * as THREE from 'three'
import { GEO, MAT, SUN, mulberry32, radialTexture } from './materials'

const vert = /* glsl */ `
  varying vec3 vDir;
  void main() {
    vDir = normalize(position);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`
const frag = /* glsl */ `
  varying vec3 vDir;
  uniform vec3 uTop; uniform vec3 uMid; uniform vec3 uBottom; uniform vec3 uSun; uniform vec3 uSunColor;
  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  void main() {
    vec3 d = normalize(vDir);
    float h = d.y;
    vec3 col = mix(uBottom, uMid, smoothstep(-0.02, 0.2, h));
    col = mix(col, uTop, smoothstep(0.2, 0.75, h));
    float s = max(dot(d, uSun), 0.0);
    col += uSunColor * (pow(s, 5.0) * 0.32 + pow(s, 40.0) * 0.8);
    vec2 sp = d.xz / max(d.y, 0.05) * 60.0;
    float st = step(0.996, hash(floor(sp))) * smoothstep(0.3, 0.75, h) * 0.8;
    col += vec3(st);
    gl_FragColor = vec4(col, 1.0);
  }
`

export function Sky() {
  const uniforms = useMemo(
    () => ({
      uTop: { value: new THREE.Color('#2a1a4d') },
      uMid: { value: new THREE.Color('#b9566a') },
      uBottom: { value: new THREE.Color('#f5a861') },
      uSun: { value: SUN.clone() },
      uSunColor: { value: new THREE.Color('#ffd9a0') },
    }),
    [],
  )
  const sunTex = useMemo(() => radialTexture('rgba(255,236,190,1)', 'rgba(255,170,90,0)', 256), [])
  const clouds = useMemo(() => {
    const r = mulberry32(7)
    return Array.from({ length: 9 }, () => {
      const a = r() * Math.PI * 2
      const rad = 210 + r() * 60
      return {
        pos: [Math.cos(a) * rad, 40 + r() * 45, Math.sin(a) * rad] as [number, number, number],
        s: 6 + r() * 8,
        puffs: Array.from({ length: 4 }, (_, i) => ({ x: (i - 1.5) * 1.1 + (r() - 0.5), y: (r() - 0.5) * 0.4, z: (r() - 0.5) * 0.8, s: 0.6 + r() * 0.6 })),
      }
    })
  }, [])

  return (
    <group>
      <mesh scale={700} frustumCulled={false}>
        <sphereGeometry args={[1, 32, 20]} />
        <shaderMaterial vertexShader={vert} fragmentShader={frag} uniforms={uniforms} side={THREE.BackSide} depthWrite={false} fog={false} />
      </mesh>
      <sprite position={SUN.clone().multiplyScalar(640)} scale={[150, 150, 1]}>
        <spriteMaterial map={sunTex} transparent depthWrite={false} fog={false} toneMapped={false} blending={THREE.AdditiveBlending} />
      </sprite>
      {clouds.map((c, i) => (
        <group key={i} position={c.pos} scale={c.s}>
          {c.puffs.map((p, j) => (
            <mesh key={j} geometry={GEO.sphere} material={MAT.cloud} position={[p.x, p.y, p.z]} scale={[p.s * 1.4, p.s * 0.7, p.s]} />
          ))}
        </group>
      ))}
    </group>
  )
}
