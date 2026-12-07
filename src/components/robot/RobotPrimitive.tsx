import { RoundedBox } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import { Ground } from './Ground'
import { CatmullRomCurve3, Group, Mesh, MeshStandardMaterial, Vector3 } from 'three'

/** Hauteur du point le plus bas (pour poser l'ombre). */
export const PRIMITIVE_GROUND_Y = -0.58

const BODY = '#f4f7f8'
const DARK = '#15181c'
const ACCENT = '#5cd6f0'
const FOAM = '#9fe3f3'

function Brush({ z, running }: { z: number; running: boolean }) {
  const ref = useRef<Group>(null)
  useFrame((_, dt) => {
    if (ref.current && running) ref.current.rotation.x += dt * 9 * Math.sign(-z || 1)
  })
  const rings = useMemo(() => Array.from({ length: 9 }, (_, i) => -0.56 + i * 0.14), [])
  return (
    <group position={[0, -0.36, z]}>
      <group ref={ref}>
        <mesh rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.17, 0.17, 1.26, 40]} />
          <meshStandardMaterial color={FOAM} roughness={0.85} />
        </mesh>
        {rings.map((x) => (
          <mesh key={x} position={[x, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.178, 0.178, 0.03, 40]} />
            <meshStandardMaterial color="#6fd0e8" roughness={0.9} />
          </mesh>
        ))}
        {/* Lamelles pour lire la rotation */}
        {[0, 1, 2, 3].map((k) => (
          <mesh key={k} rotation={[(k * Math.PI) / 2, 0, 0]} position={[0, 0, 0]}>
            <boxGeometry args={[1.2, 0.36, 0.015]} />
            <meshStandardMaterial color="#7dd8ee" roughness={0.9} transparent opacity={0.5} />
          </mesh>
        ))}
      </group>
    </group>
  )
}

function Track({ x }: { x: number }) {
  const side = Math.sign(x)
  const lugs = useMemo(() => Array.from({ length: 11 }, (_, i) => -0.6 + i * 0.12), [])
  return (
    <group position={[x, -0.3, 0]}>
      <RoundedBox args={[0.2, 0.46, 1.42]} radius={0.1} smoothness={4}>
        <meshStandardMaterial color={DARK} roughness={0.7} />
      </RoundedBox>
      {/* Crampons */}
      {lugs.map((z) => (
        <mesh key={z} position={[0, -0.235, z]}>
          <boxGeometry args={[0.2, 0.03, 0.05]} />
          <meshStandardMaterial color="#23272d" roughness={0.8} />
        </mesh>
      ))}
      {/* Moyeux */}
      {[-0.5, 0.5].map((z) => (
        <group key={z} position={[side * 0.105, 0, z]} rotation={[0, 0, Math.PI / 2]}>
          <mesh>
            <cylinderGeometry args={[0.16, 0.16, 0.02, 40]} />
            <meshStandardMaterial color="#2b3036" metalness={0.4} roughness={0.4} />
          </mesh>
          <mesh position={[0, side * 0.012, 0]}>
            <cylinderGeometry args={[0.07, 0.07, 0.01, 32]} />
            <meshStandardMaterial color={ACCENT} emissive={ACCENT} emissiveIntensity={0.3} />
          </mesh>
        </group>
      ))}
    </group>
  )
}

function Cable() {
  const curve = useMemo(
    () =>
      new CatmullRomCurve3([
        new Vector3(0, 0.36, -0.58),
        new Vector3(0, 0.55, -0.85),
        new Vector3(0.1, 0.95, -1.2),
        new Vector3(0.5, 1.25, -1.7),
        new Vector3(1.2, 1.35, -2.3),
        new Vector3(2.2, 1.2, -2.9),
      ]),
    [],
  )
  const floats = useMemo(() => [0.42, 0.7].map((t) => curve.getPointAt(t)), [curve])
  return (
    <group>
      <mesh>
        <tubeGeometry args={[curve, 120, 0.028, 12, false]} />
        <meshStandardMaterial color="#e7ecef" roughness={0.45} />
      </mesh>
      {floats.map((p, i) => (
        <mesh key={i} position={p}>
          <sphereGeometry args={[0.07, 24, 24]} />
          <meshStandardMaterial color={DARK} roughness={0.4} />
        </mesh>
      ))}
    </group>
  )
}

/** Robot de piscine modélisé en primitives (fallback quand robot.glb est absent). L'avant regarde +Z. */
export function RobotPrimitive({ running }: { running: boolean }) {
  const root = useRef<Group>(null)
  const led = useRef<Mesh>(null)

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime()
    if (root.current) {
      root.current.position.y = running ? Math.sin(t * 6) * 0.012 : 0
      root.current.rotation.x = running ? Math.sin(t * 3.1) * 0.012 : 0
    }
    if (led.current) {
      const m = led.current.material as MeshStandardMaterial
      m.emissiveIntensity = running ? 1.4 + Math.sin(t * 4) * 0.6 : 0.5
    }
  })

  return (
    <>
    <Ground y={PRIMITIVE_GROUND_Y} />
    <group ref={root} position={[0, 0.05, 0]}>
      {/* Châssis */}
      <RoundedBox args={[1.24, 0.5, 1.3]} radius={0.2} smoothness={6} position={[0, -0.02, 0]}>
        <meshPhysicalMaterial color={BODY} roughness={0.28} clearcoat={1} clearcoatRoughness={0.15} />
      </RoundedBox>
      {/* Capot fumé */}
      <RoundedBox args={[1.02, 0.16, 0.98]} radius={0.075} smoothness={5} position={[0, 0.25, -0.02]}>
        <meshPhysicalMaterial color="#0d1417" roughness={0.12} metalness={0.1} clearcoat={1} clearcoatRoughness={0.05} />
      </RoundedBox>
      {/* Liseré accent */}
      <RoundedBox args={[1.05, 0.03, 1.01]} radius={0.015} smoothness={3} position={[0, 0.17, -0.02]}>
        <meshStandardMaterial color={ACCENT} emissive={ACCENT} emissiveIntensity={0.25} />
      </RoundedBox>
      {/* Barre LED avant */}
      <mesh ref={led} position={[0, 0.02, 0.652]}>
        <boxGeometry args={[0.5, 0.045, 0.01]} />
        <meshStandardMaterial color={ACCENT} emissive={ACCENT} emissiveIntensity={0.5} toneMapped={false} />
      </mesh>
      {/* Grille d'aspiration avant */}
      {[-0.09, -0.15].map((y) => (
        <mesh key={y} position={[0, y, 0.648]}>
          <boxGeometry args={[0.82, 0.018, 0.01]} />
          <meshStandardMaterial color="#c9d3d7" roughness={0.6} />
        </mesh>
      ))}
      {/* Poignée */}
      <group position={[0, 0.33, -0.05]}>
        <mesh>
          <torusGeometry args={[0.3, 0.045, 20, 48, Math.PI]} />
          <meshPhysicalMaterial color={DARK} roughness={0.35} clearcoat={0.6} />
        </mesh>
        {[-0.3, 0.3].map((x) => (
          <mesh key={x} position={[x, -0.01, 0]}>
            <cylinderGeometry args={[0.07, 0.08, 0.04, 24]} />
            <meshStandardMaterial color={DARK} roughness={0.5} />
          </mesh>
        ))}
      </group>
      <Track x={-0.72} />
      <Track x={0.72} />
      <Brush z={0.5} running={running} />
      <Brush z={-0.5} running={running} />
      <Cable />
    </group>
    </>
  )
}
