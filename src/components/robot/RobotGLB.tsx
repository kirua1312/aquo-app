import { useGLTF } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import { Box3, Group, Vector3 } from 'three'
import { ROBOT_MODEL } from '../../config/robot'
import { Ground } from './Ground'

/** Décodeur Draco auto-hébergé (public/draco/) : rien n'est chargé depuis un CDN. */
const DRACO_PATH = '/draco/'

/** Modèle public/models/robot.glb : centré, mis à l'échelle et orienté selon src/config/robot.ts. */
export function RobotGLB({ running }: { running: boolean }) {
  const { scene } = useGLTF(ROBOT_MODEL.path, DRACO_PATH, true)
  const root = useRef<Group>(null)

  const { object, offset, k, groundY } = useMemo(() => {
    const object = scene.clone(true)
    object.traverse((o) => {
      o.castShadow = true
    })
    const box = new Box3().setFromObject(object)
    const size = box.getSize(new Vector3())
    const center = box.getCenter(new Vector3())
    const maxDim = Math.max(size.x, size.y, size.z) || 1
    const k = (ROBOT_MODEL.targetSize / maxDim) * ROBOT_MODEL.scale
    return {
      object,
      offset: center.multiplyScalar(-1),
      k,
      groundY: (-size.y / 2) * k + ROBOT_MODEL.yOffset,
    }
  }, [scene])

  useFrame(({ clock }) => {
    if (!root.current) return
    const t = clock.getElapsedTime()
    root.current.position.y = ROBOT_MODEL.yOffset + (running ? Math.sin(t * 6) * 0.012 : 0)
  })

  return (
    <>
      <group ref={root} rotation={[0, (ROBOT_MODEL.rotationY * Math.PI) / 180, 0]} scale={k}>
        <primitive object={object} position={offset} />
      </group>
      <Ground y={groundY} />
    </>
  )
}

// Lance le téléchargement du modèle dès le chargement du module 3D.
if (__HAS_ROBOT_GLB__) useGLTF.preload(ROBOT_MODEL.path, DRACO_PATH, true)
