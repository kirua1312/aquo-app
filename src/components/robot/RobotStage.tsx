import { lazy, Suspense } from 'react'

const RobotViewer = lazy(() => import('./RobotViewer'))

/** Motif de caustiques (SVG statique, rastérisé une fois puis animé en CSS : très léger). */
const CAUSTICS = `url("data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns='http://www.w3.org/2000/svg' width='420' height='420'><filter id='f' x='0' y='0' width='100%' height='100%'><feTurbulence type='fractalNoise' baseFrequency='0.011' numOctaves='2' seed='7' stitchTiles='stitch'/><feColorMatrix type='matrix' values='0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 1 0 0 0 0'/><feComponentTransfer><feFuncA type='table' tableValues='0 0 0 0 0 0.9 0 0 0 0'/></feComponentTransfer><feGaussianBlur stdDeviation='1.2'/></filter><rect width='100%' height='100%' filter='url(%23f)'/></svg>`,
).replace(/%2523/g, '%23')}")`

/** Grand cercle « eau de piscine » contenant le robot 3D. */
export function RobotStage({ running }: { running: boolean }) {
  return (
    <div
      className="relative mx-auto aspect-square w-full max-w-[340px] overflow-hidden rounded-full shadow-[0_30px_60px_-30px_rgba(11,125,153,0.55)]"
      style={{
        background:
          'radial-gradient(120% 90% at 30% 15%, #f4fdff 0%, #c9f2fb 32%, #86def3 62%, #3cc6e6 85%, #1aa9cd 100%)',
        isolation: 'isolate',
      }}
    >
      <div
        aria-hidden
        className="pointer-events-none absolute -inset-[30%] opacity-70 mix-blend-soft-light"
        style={{ backgroundImage: CAUSTICS, backgroundSize: '260px 260px', animation: 'caustic-a 18s ease-in-out infinite' }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -inset-[30%] opacity-45 mix-blend-overlay"
        style={{ backgroundImage: CAUSTICS, backgroundSize: '380px 380px', animation: 'caustic-b 24s ease-in-out infinite' }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 rounded-full"
        style={{ boxShadow: 'inset 0 -30px 60px rgba(4,49,61,0.18), inset 0 10px 40px rgba(255,255,255,0.55)' }}
      />
      <div className="absolute inset-0" role="img" aria-label="Robot de piscine en 3D, faites-le pivoter du doigt">
        <Suspense fallback={<div className="h-full w-full animate-pulse" />}>
          <RobotViewer running={running} />
        </Suspense>
      </div>
    </div>
  )
}
