import { useId } from "react"
import { XAxis, YAxis } from "./chart/Chart"
import { clamp, formatNumber, linePath, linear } from "@/lib/viz/scale"
import {
  START,
  contourPoints,
  covarianceEllipse,
  type Problem,
  type runEnsemble,
  type runGd,
  type predictSpread,
} from "@/lib/viz/sgdDynamics"

type ViewId = "whole" | "zoom"
const FLOOR_EXPONENT = -6

/** Contour levels are values of L - L_min; each is 4x the previous one. */
const LEVELS = {
  whole: [0.05, 0.2, 0.8, 3.2, 12.8, 51.2],
  zoom: [0.002, 0.008, 0.032, 0.128, 0.512, 2.048],
}

export type Sim = {
  ensemble: ReturnType<typeof runEnsemble>
  gd: ReturnType<typeof runGd>
  prediction: ReturnType<typeof predictSpread>
}

/** Server and browser can disagree in the last bits of Math.cos/log, so rendered coordinates are rounded. */
function round2(value: number): number {
  return Math.round(value * 100) / 100
}
function sup(exponent: number): string {
  const digits: Record<string, string> = {
    "-": "⁻",
    "0": "⁰",
    "1": "¹",
    "2": "²",
    "3": "³",
    "4": "⁴",
    "5": "⁵",
    "6": "⁶",
    "7": "⁷",
    "8": "⁸",
    "9": "⁹",
  }
  return (
    "10" +
    String(exponent)
      .split("")
      .map((c) => digits[c] ?? c)
      .join("")
  )
}

export function ParameterSpace({
  problem,
  inner,
  view,
  showCloud,
  sim,
  gdDiverged,
  anyDiverged,
}: {
  problem: Problem
  inner: { width: number; height: number }
  view: ViewId
  showCloud: boolean
  sim: Sim
  gdDiverged: boolean
  anyDiverged: boolean
}) {
  const clipId = `clip-${useId().replace(/[^a-zA-Z0-9]/g, "")}`
  const { width, height } = inner
  const [ox, oy] = problem.optimum
  // Equal pixels per unit on both axes keeps the ellipses true to the geometry.
  const bounds = view === "whole" ? { cx: -0.1, cy: 0.9, minX: 5.6, minY: 3.7 } : { cx: ox, cy: oy, minX: 1.6, minY: 1.0 }
  const pxPerUnit = Math.min(width / bounds.minX, height / bounds.minY)
  const spanX = width / pxPerUnit
  const spanY = height / pxPerUnit
  const sx = linear([bounds.cx - spanX / 2, bounds.cx + spanX / 2], [0, width])
  const sy = linear([bounds.cy - spanY / 2, bounds.cy + spanY / 2], [height, 0])
  const px = (p: readonly [number, number]) => [round2(sx(p[0])), round2(sy(p[1]))] as [number, number]

  const toPoints = (path: Float64Array) => {
    const out: [number, number][] = []
    for (let i = 0; i < path.length; i += 2) out.push(px([path[i], path[i + 1]]))
    return out
  }
  const sgdPoints = toPoints(sim.ensemble.first.path)
  const gdPoints = toPoints(sim.gd.path)
  const levels = LEVELS[view]
  const ring = sim.prediction ? covarianceEllipse(sim.prediction.covariance) : null
  const ringPath =
    ring && ring.radii[0] > 1e-9
      ? linePath(
          Array.from({ length: 65 }, (_, k) => {
            const phi = (2 * Math.PI * k) / 64
            const a = 2 * ring.radii[0] * Math.cos(phi)
            const b = 2 * ring.radii[1] * Math.sin(phi)
            const mean = sim.prediction!.mean
            return px([mean[0] + a * ring.axes[0][0] + b * ring.axes[1][0], mean[1] + a * ring.axes[0][1] + b * ring.axes[1][1]])
          }),
        )
      : null

  const xTicks = sx.ticks(Math.max(3, Math.round(width / 90)))
  const yTicks = sy.ticks(5)
  const [startX, startY] = px(START)
  const [optX, optY] = px(problem.optimum)
  const sgdEnd = sgdPoints[sgdPoints.length - 1]
  const startVisible = startX > 0 && startX < width && startY > 0 && startY < height

  const finals = sim.ensemble.finals.map(px)
  let cloudRadius = 0
  for (const f of finals) cloudRadius = Math.max(cloudRadius, Math.hypot(f[0] - optX, f[1] - optY))
  cloudRadius = clamp(cloudRadius, 6, height / 2)
  const cloudLabelX = clamp(optX + cloudRadius + 10, 0, width - 66)
  const cloudLabelY = clamp(optY - cloudRadius - 8, 12, height - 8)

  const contourLabels = [2, 4].map((k) => {
    const pts = contourPoints(problem, levels[k], 96).map(px)
    let best = pts[0]
    for (const pt of pts) if (pt[1] < best[1]) best = pt
    return { level: levels[k], x: best[0], y: best[1] }
  })

  return (
    <>
      <defs>
        <clipPath id={clipId}>
          <rect x={0} y={0} width={width} height={height} />
        </clipPath>
      </defs>
      <XAxis scale={sx} y={height} ticks={xTicks} label="w₁" format={(v) => formatNumber(v, 1)} />
      <YAxis scale={sy} ticks={yTicks} label="w₂" format={(v) => formatNumber(v, 1)} />
      <rect x={0} y={0} width={width} height={height} fill="none" className="viz-grid" />
      <g clipPath={`url(#${clipId})`}>
        {levels.map((level) => (
          <path
            key={level}
            d={linePath(contourPoints(problem, level, 96).map(px))}
            fill="none"
            className="viz-stroke-muted"
            strokeWidth={1}
            strokeOpacity={0.45}
          />
        ))}
        {contourLabels.map((label) =>
          label.y > 14 && label.y < height - 4 && label.x > 30 && label.x < width - 30 ? (
            <text
              key={label.level}
              className="viz-text"
              x={label.x}
              y={label.y - 4}
              textAnchor="middle"
              style={{ paintOrder: "stroke", stroke: "var(--viz-surface)", strokeWidth: 3 }}
            >
              {formatNumber(label.level, 3)}
            </text>
          ) : null,
        )}
        <path
          d={linePath(gdPoints)}
          fill="none"
          className="viz-stroke-ink"
          strokeWidth={1.5}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path d={linePath(sgdPoints)} className="viz-line viz-stroke-1" strokeOpacity={0.9} />
        {ringPath && !anyDiverged ? (
          <path d={ringPath} fill="none" className="viz-stroke-muted" strokeWidth={1.5} strokeDasharray="5 4" />
        ) : null}
        {showCloud && !anyDiverged
          ? finals.map((f, i) => (
              <circle
                key={i}
                cx={f[0]}
                cy={f[1]}
                r={3.5}
                className="viz-fill-2"
                stroke="var(--viz-surface)"
                strokeWidth={1}
                fillOpacity={0.9}
              />
            ))
          : null}
        {/* optimum: cross */}
        <g className="viz-stroke-ink" strokeWidth={2} strokeLinecap="round">
          <line x1={optX - 6} x2={optX + 6} y1={optY} y2={optY} />
          <line x1={optX} x2={optX} y1={optY - 6} y2={optY + 6} />
        </g>
        {startVisible ? <circle cx={startX} cy={startY} r={5} className="viz-dot viz-fill-ink" /> : null}
        {!gdDiverged ? <circle cx={sgdEnd[0]} cy={sgdEnd[1]} r={5} className="viz-dot viz-fill-1" /> : null}
      </g>
      {startVisible ? (
        <text className="viz-text-strong" x={startX + 9} y={startY - 8}>
          start
        </text>
      ) : null}
      <text
        className="viz-text-strong"
        x={clamp(optX + 10, 4, width - 60)}
        y={clamp(optY + 20, 14, height - 6)}
        style={{ paintOrder: "stroke", stroke: "var(--viz-surface)", strokeWidth: 3 }}
      >
        optimum
      </text>
      {showCloud && !anyDiverged ? (
        <text
          className="viz-text-strong"
          x={cloudLabelX}
          y={cloudLabelY}
          style={{ paintOrder: "stroke", stroke: "var(--viz-surface)", strokeWidth: 3 }}
        >
          endpoints
        </text>
      ) : null}
      {anyDiverged ? (
        <g>
          <rect
            x={width / 2 - 110}
            y={height / 2 - 22}
            width={220}
            height={44}
            rx={4}
            fill="var(--viz-surface)"
            stroke="var(--viz-axis)"
          />
          <text className="viz-text-strong" x={width / 2} y={height / 2 + 4} textAnchor="middle">
            Diverges at this η
          </text>
        </g>
      ) : null}
    </>
  )
}

/* -------------------------------- chart B -------------------------------- */

export function LossChart({ inner, steps, sim }: { inner: { width: number; height: number }; steps: number; sim: Sim }) {
  const { width, height } = inner
  const { gd, ensemble, prediction } = sim
  const sgd = ensemble.first
  const start = Math.max(sgd.excess[0], 1e-6)
  const top = Math.ceil(Math.log10(start * 1.5))
  const sx = linear([0, steps], [0, width])
  const sy = linear([FLOOR_EXPONENT, top], [height, 0])
  const logY = (v: number) => round2(sy(clamp(Math.log10(Math.max(v, 1e-300)), FLOOR_EXPONENT, top)))
  const series = (values: ArrayLike<number>) => {
    const pts: [number, number][] = []
    for (let t = 0; t <= steps; t += 1) if (Number.isFinite(values[t])) pts.push([round2(sx(t)), logY(values[t])])
    return pts
  }
  const decades: number[] = []
  for (let k = FLOOR_EXPONENT; k <= top; k += 2) decades.push(k)

  const diverged = gd.diverged || ensemble.divergedCount > 0
  const gdPts = series(gd.excess)
  const sgdPts = series(sgd.excess)
  const predPts = prediction ? series(prediction.excess) : []
  const lastSgd = sgdPts[sgdPts.length - 1]
  const lastGd = gdPts[gdPts.length - 1]

  return (
    <>
      <XAxis scale={sx} y={height} label="step" format={(v) => String(Math.round(v))} />
      <YAxis scale={sy} ticks={decades} label="L − L_min" grid gridWidth={width} format={sup} />
      {predPts.length > 1 && !diverged ? (
        <path
          d={linePath(predPts)}
          fill="none"
          className="viz-stroke-muted"
          strokeWidth={2}
          strokeDasharray="5 4"
          strokeLinecap="round"
        />
      ) : null}
      <path d={linePath(gdPts)} className="viz-line viz-stroke-ink" />
      <path d={linePath(sgdPts)} className="viz-line viz-stroke-1" />
      {lastSgd && !diverged ? <circle cx={lastSgd[0]} cy={lastSgd[1]} r={4} className="viz-dot viz-fill-1" /> : null}
      {lastGd && !gd.diverged ? <circle cx={lastGd[0]} cy={lastGd[1]} r={4} className="viz-dot viz-fill-ink" /> : null}
      {lastSgd && !diverged ? (
        <text className="viz-text-strong" x={width + 8} y={lastSgd[1] + 4}>
          SGD
        </text>
      ) : null}
      {lastGd && !diverged ? (
        <text
          className="viz-text-strong"
          x={width + 8}
          y={lastSgd && Math.abs(lastGd[1] - lastSgd[1]) < 13 ? lastSgd[1] + 18 : lastGd[1] + 4}
        >
          full batch
        </text>
      ) : null}
    </>
  )
}
