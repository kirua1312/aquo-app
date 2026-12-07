import { ContactShadows } from '@react-three/drei'

/** Ombre de contact douce sous le robot. */
export function Ground({ y }: { y: number }) {
  return <ContactShadows position={[0, y - 0.005, 0]} opacity={0.42} blur={2.6} scale={5} far={1.6} resolution={512} color="#04313d" frames={1} />
}
