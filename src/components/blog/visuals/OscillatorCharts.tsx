import { useId } from "react"
import { Chart, XAxis, YAxis } from "./chart/Chart"
import { formatNumber, linear, linePath } from "@/lib/viz/scale"
import { EVAL_GRID, OBS_END, T_MAX } from "@/lib/viz/physicsInformed"
export type LawId = "correct" | "stiffness" | "damping"
export const T_CLIP = 1.6

/** Round SVG coordinates: the fit is ill-conditioned, so last-digit float noise must not reach the markup. */
const px = (v: number) => Math.round(v * 100) / 100

/** Nudge labels apart vertically (positions are top-to-bottom baselines). */
function spread(ys: number[], gap: number, min: number, max: number): number[] {
  const order = ys.map((y, i) => [y, i] as const).sort((a, b) => a[0] - b[0])
  const out = new Array<number>(ys.length)
  let prev = min - gap
  for (const [y, i] of order) {
    const v = Math.max(y, prev + gap)
    out[i] = v
    prev = v
  }
  const overflow = prev - max
  if (overflow > 0) for (let i = 0; i < out.length; i += 1) out[i] -= overflow
  return out
}

interface DrawProps {
  sensors: { t: number[]; y: number[] }
  dataCurve: { u: number[] }
  dataMetrics: { rmseOutside: number }
  sweep: { lambda: number; correct: number; slightlyWrong: number; wrongDamping: number }[]
}

export function MainChart({
  label,
  truth,
  draw,
  physicsU,
}: {
  label: string
  truth: number[]
  draw: DrawProps
  physicsU: number[]
}) {
  const clipId = `pi-clip-${useId().replace(/[^a-zA-Z0-9]/g, "")}`
  return (
    <Chart label={label} height={216} margin={{ left: 44, right: 14 }}>
      {({ width, height }) => {
        const x = linear([0, T_MAX], [0, width])
        const y = linear([-T_CLIP, T_CLIP], [height, 0])
        const path = (u: readonly number[]) =>
          linePath(EVAL_GRID.map((t, i) => [x(t), y(Math.max(-T_CLIP * 1.5, Math.min(T_CLIP * 1.5, u[i])))] as const))

        // flag labels: leftmost anchor on the top row, so leaders never cross a lower label
        const narrow = x(OBS_END) < 170
        return (
          <>
            <defs>
              <clipPath id={clipId}>
                <rect x={0} y={0} width={width} height={height} />
              </clipPath>
            </defs>
            <rect x={x(OBS_END)} y={0} width={width - x(OBS_END)} height={height} className="viz-fill-muted viz-wash" />
            <YAxis scale={y} ticks={[-1.5, -1, -0.5, 0, 0.5, 1, 1.5]} grid gridWidth={width} label="displacement u" />
            <XAxis scale={x} y={height} ticks={[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10]} label="time t (s)" />
            <line x1={x(OBS_END)} x2={x(OBS_END)} y1={0} y2={height} className="viz-stroke-muted" strokeDasharray="2 4" />
            <text className="viz-text" x={x(OBS_END) - 6} y={height - 8} textAnchor="end">
              {narrow ? "observed" : `observed window 0–${OBS_END} s`}
            </text>
            <text className="viz-text" x={x(OBS_END) + 6} y={height - 8}>
              {narrow ? "no sensors" : "no sensors here"}
            </text>
            <g clipPath={`url(#${clipId})`}>
              <path d={path(truth)} className="viz-line viz-stroke-ink" strokeDasharray="5 4" />
              <path d={path(draw.dataCurve.u)} className="viz-line viz-stroke-2" />
              <path d={path(physicsU)} className="viz-line viz-stroke-1" />
            </g>
            {draw.sensors.t.map((t, i) => (
              <circle key={i} cx={px(x(t))} cy={px(y(draw.sensors.y[i]))} r={4.5} className="viz-dot viz-fill-ink" />
            ))}
          </>
        )
      }}
    </Chart>
  )
}

export function SweepChart({
  label,
  draw,
  lambdaIndex,
  lawId,
}: {
  label: string
  draw: DrawProps
  lambdaIndex: number
  lawId: LawId
}) {
  const LOG_MIN = -2.6
  const LOG_MAX = 0.5
  return (
    <Chart label={label} height={216} margin={{ left: 44, right: 14 }}>
      {({ width, height }) => {
        const x = linear([-5, 3], [0, width])
        const y = linear([LOG_MIN, LOG_MAX], [height, 0])
        const ly = (v: number) => Math.max(LOG_MIN, Math.min(LOG_MAX, Math.log10(Math.max(v, 1e-12))))
        const series = [
          {
            key: "correct",
            label: "correct law",
            cls: "viz-stroke-1",
            dash: undefined,
            get: (p: DrawProps["sweep"][number]) => p.correct,
          },
          {
            key: "stiffness",
            label: "wrong k=6",
            cls: "viz-stroke-ink",
            dash: "7 4",
            get: (p: DrawProps["sweep"][number]) => p.slightlyWrong,
          },
          {
            key: "damping",
            label: "wrong c=1.2",
            cls: "viz-stroke-ink",
            dash: "1 5",
            get: (p: DrawProps["sweep"][number]) => p.wrongDamping,
          },
        ] as const
        const lines = series.map((s) => ({
          ...s,
          pts: draw.sweep.map((p) => [x(Math.log10(p.lambda)), y(ly(s.get(p)))] as const),
        }))
        const dataY = px(y(ly(draw.dataMetrics.rmseOutside)))
        const labelEntries = [
          { key: "data", text: "data only (λ = 0)", y: dataY },
          ...lines.map((l) => ({ key: l.key, text: l.label, y: l.pts[l.pts.length - 1][1] })),
        ]
        const placed = spread(
          labelEntries.map((e) => e.y - 6),
          13,
          10,
          height - 6,
        )
        const active = lines.find((l) => l.key === lawId)
        const current = lambdaIndex > 0 && active ? active.pts[lambdaIndex - 1] : null
        const yTicks = [-2, -1, 0]
        return (
          <>
            <YAxis
              scale={y}
              ticks={yTicks}
              format={(v) => formatNumber(10 ** v, 3)}
              grid
              gridWidth={width}
              label="error outside"
            />
            <XAxis
              scale={x}
              y={height}
              ticks={width < 340 ? [-5, -3, -1, 1, 3] : [-5, -4, -3, -2, -1, 0, 1, 2, 3]}
              format={(v) => (v === 0 ? "1" : `1e${v}`)}
              label="physics weight λ (log scale)"
            />
            <line x1={0} x2={width} y1={dataY} y2={dataY} className="viz-line viz-stroke-2" strokeDasharray="6 4" />
            {lines.map((l) => (
              <path
                key={l.key}
                d={linePath(l.pts)}
                className={`viz-line ${l.cls}`}
                strokeDasharray={l.dash}
                opacity={l.key === lawId ? 1 : 0.7}
              />
            ))}
            {current ? (
              <>
                <line
                  x1={px(current[0])}
                  x2={px(current[0])}
                  y1={0}
                  y2={height}
                  className="viz-stroke-muted"
                  strokeWidth={1}
                  strokeDasharray="2 3"
                />
                <circle cx={px(current[0])} cy={px(current[1])} r={5} className="viz-dot viz-fill-ink" />
              </>
            ) : null}
            {labelEntries.map((e, i) => (
              <text
                key={e.key}
                className="viz-text-strong"
                x={width - 4}
                y={px(placed[i])}
                textAnchor="end"
                stroke="var(--viz-surface)"
                strokeWidth={4}
                paintOrder="stroke"
                aria-hidden="true"
              >
                {e.text}
              </text>
            ))}
          </>
        )
      }}
    </Chart>
  )
}
