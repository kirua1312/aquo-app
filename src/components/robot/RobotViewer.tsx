import { Environment, Lightformer, OrbitControls } from '@react-three/drei'
import { Canvas, useThree } from '@react-three/fiber'
import { Component, Suspense, useEffect, type ReactNode } from 'react'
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

function Model({ running }: { running: boolean }) {
  if (!__HAS_ROBOT_GLB__) return <RobotPrimitive running={running} />
  const fallback = <RobotPrimitive running={running} />
  return (
    <GlbBoundary fallback={fallback}>
      <Suspense fallback={null}>
        <RobotGLB running={running} />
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
      <Environment resolution={128} frames={1}>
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
