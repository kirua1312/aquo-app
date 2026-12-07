import { Environment, Lightformer, OrbitControls } from '@react-three/drei'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Component, Suspense, useEffect, useRef, type ReactNode } from 'react'
import type { DirectionalLight } from 'three'
import { ROBOT_MODEL } from '../../config/robot'
import { useReducedMotion } from '../../lib/useReducedMotion'
import { RobotGLB } from './RobotGLB'
import { RobotPrimitive } from './RobotPrimitive'

class GlbBoundary extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  componentDidCatch() {
    /* robot.glb illisible : on garde le modèle en primitives */
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children
  }
}

/** Force un rendu quand le modèle a fini de charger (utile en frameloop="demand"). */
function InvalidateOnMount() {
  const invalidate = useThree((s) => s.invalidate)
  useEffect(() => {
    invalidate()
    const id = window.setTimeout(() => invalidate(), 100)
    return () => window.clearTimeout(id)
  }, [invalidate])
  return null
}

function Model({ running }: { running: boolean }) {
  if (!__HAS_ROBOT_GLB__) return <RobotPrimitive running={running} />
  const fallback = <RobotPrimitive running={running} />
  return (
    <GlbBoundary fallback={fallback}>
      <Suspense fallback={null}>
        <RobotGLB running={running} />
        <InvalidateOnMount />
      </Suspense>
    </GlbBoundary>
  )
}

/** En mode réduit (frameloop="demand"), on redessine quand l'état change. */
function Invalidate({ running }: { running: boolean }) {
  const invalidate = useThree((s) => s.invalidate)
  useEffect(() => {
    invalidate()
  }, [running, invalidate])
  return null
}

/** Lumières de contour placées à l'opposé de la caméra : elles suivent la rotation pour toujours détourer le robot. */
function RimLights({ intensity }: { intensity: number }) {
  const a = useRef<DirectionalLight>(null)
  const b = useRef<DirectionalLight>(null)
  const camera = useThree((s) => s.camera)
  useFrame(() => {
    const { x, z } = camera.position
    // Derrière le robot, légèrement décalées à gauche et à droite de l'axe de vue.
    a.current?.position.set(-x * 1.2 + z * 0.6, 2.6, -z * 1.2 - x * 0.6)
    b.current?.position.set(-x * 1.2 - z * 0.6, 1.8, -z * 1.2 + x * 0.6)
  })
  return (
    <>
      <directionalLight ref={a} intensity={intensity} color="#e6fbff" />
      <directionalLight ref={b} intensity={intensity * 0.7} color="#9be6f6" />
    </>
  )
}

const IS_GLB = __HAS_ROBOT_GLB__
const ENV_INTENSITY = IS_GLB ? ROBOT_MODEL.envIntensity : 1
const RIM_INTENSITY = IS_GLB ? ROBOT_MODEL.rimIntensity : 0

export default function RobotViewer({ running }: { running: boolean }) {
  const reduced = useReducedMotion()
  return (
    <Canvas
      dpr={[1, 2]}
      frameloop={reduced ? 'demand' : 'always'}
      camera={{ position: [3.25, 1.85, 3.95], fov: 30, near: 0.1, far: 50 }}
      gl={{ alpha: true, antialias: true, powerPreference: 'high-performance' }}
      style={{ touchAction: 'none' }}
      aria-hidden
    >
      <ambientLight intensity={0.55} />
      <directionalLight position={[3, 5, 4]} intensity={1.8} />
      <directionalLight position={[-4, 2, -3]} intensity={0.6} color="#bdeff9" />
      {RIM_INTENSITY > 0 && <RimLights intensity={RIM_INTENSITY} />}
      <Environment resolution={256} frames={1} environmentIntensity={ENV_INTENSITY}>
        <Lightformer form="ring" intensity={1.5} position={[0, 3, -4]} scale={3} />
        <Lightformer form="rect" intensity={2.5} position={[0, 4, 2]} scale={[6, 2, 1]} />
        <Lightformer form="rect" intensity={1.2} color="#bdeff9" position={[-4, 1, 0]} rotation-y={Math.PI / 2} scale={[4, 2, 1]} />
        <Lightformer form="rect" intensity={1} position={[4, 1, -2]} rotation-y={-Math.PI / 2} scale={[4, 2, 1]} />
      </Environment>
      <Model running={running} />
      <OrbitControls
        enableZoom={false}
        enablePan={false}
        enableDamping
        autoRotate={!reduced}
        autoRotateSpeed={running ? 5 : 1.1}
        minPolarAngle={Math.PI / 5}
        maxPolarAngle={Math.PI / 2.05}
        target={[0, -0.05, 0]}
      />
      {reduced && <Invalidate running={running} />}
    </Canvas>
  )
}
