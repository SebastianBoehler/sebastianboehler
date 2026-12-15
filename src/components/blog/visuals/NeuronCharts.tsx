import { useMemo } from "react"
import { Chart, Legend, XAxis, YAxis } from "./chart/Chart"
import { linear, linePath } from "@/lib/viz/scale"
import {
  CREDIT_WINDOW_S,
  V_REST_MV,
  V_THRESHOLD_MV,
  lifTrace,
  type CreditId,
  type FeedbackMode,
  type LifRun,
} from "@/lib/viz/neuroLearning"
const HALO = { paintOrder: "stroke", stroke: "var(--viz-surface)", strokeWidth: 4, strokeLinejoin: "round" } as const

const V_DOMAIN: [number, number] = [-76, -44]

const mv = (v: number, digits = 1) => `${v.toFixed(digits).replace("-", "−")} mV`
export function MembraneChart({
  run,
  alone,
  tEnd,
  label,
  bracket,
}: {
  run: LifRun
  alone: { A: LifRun; B: LifRun }
  tEnd: number
  label: string
  bracket?: { from: number; to: number }
}) {
  const trace = useMemo(() => lifTrace(run, tEnd), [run, tEnd])
  const traceA = useMemo(() => lifTrace(alone.A, tEnd), [alone.A, tEnd])
  const traceB = useMemo(() => lifTrace(alone.B, tEnd), [alone.B, tEnd])

  return (
    <div>
      <Chart label={label} height={236} margin={{ top: 34, left: 56, right: 22, bottom: 44 }}>
        {({ width, height }) => {
          const xs = linear([0, tEnd], [0, width])
          const ys = linear(V_DOMAIN, [height, 0])
          const path = (points: { t: number; v: number }[]) => linePath(points.map((p) => [xs(p.t), ys(p.v)]))
          const thresholdY = ys(V_THRESHOLD_MV)
          const events = run.events
          return (
            <>
              <YAxis
                scale={ys}
                ticks={[-70, -65, -60, -55, -50, -45]}
                format={(v) => `${v}`.replace("-", "−")}
                label="Membrane V (mV)"
                grid
                gridWidth={width}
              />
              <XAxis
                scale={xs}
                y={height}
                ticks={niceTimeTicks(tEnd).filter((_, i) => width > 340 || i % 2 === 0)}
                label="Time (ms)"
              />

              <line
                className="viz-stroke-muted"
                x1={0}
                x2={width}
                y1={thresholdY}
                y2={thresholdY}
                strokeWidth={1.5}
                strokeDasharray="6 4"
              />
              <text className="viz-text" x={width} y={thresholdY - 6} textAnchor="end">
                threshold {mv(V_THRESHOLD_MV, 0)}
              </text>

              {events.map((event, i) => (
                <line
                  key={`g${i}`}
                  className={`viz-stroke-${event.source === "A" ? 1 : 2}`}
                  x1={xs(event.t)}
                  x2={xs(event.t)}
                  y1={ys(V_REST_MV + event.uPeak)}
                  y2={height}
                  strokeWidth={1}
                  strokeDasharray="2 3"
                  opacity={0.7}
                />
              ))}

              <path
                className="viz-line viz-stroke-1"
                d={path(traceA)}
                strokeDasharray="4 4"
                strokeWidth={1.5}
                opacity={0.9}
              />
              <path
                className="viz-line viz-stroke-2"
                d={path(traceB)}
                strokeDasharray="4 4"
                strokeWidth={1.5}
                opacity={0.9}
              />
              <path className="viz-line viz-stroke-ink" d={path(trace)} />

              {bracket ? <Bracket xs={xs} y={ys(-74)} from={bracket.from} to={bracket.to} /> : null}

              {events.map((event, i) => {
                const x = xs(event.t)
                const y = ys(V_REST_MV + event.uPeak)
                const crowded = i > 0 && x - xs(events[i - 1].t) < 56
                const labelY = crowded ? -18 : -3
                const text = `${event.source} +${event.w % 1 === 0 ? event.w : event.w.toFixed(1)} mV${event.spiked ? "" : ""}`
                return (
                  <g key={`m${i}`}>
                    {event.spiked ? (
                      <path
                        className="viz-dot viz-fill-ink"
                        d={`M${x},${y - 7}L${x + 7},${y}L${x},${y + 7}L${x - 7},${y}Z`}
                      />
                    ) : (
                      <circle className={`viz-dot viz-fill-${event.source === "A" ? 1 : 2}`} cx={x} cy={y} r={5} />
                    )}
                    <text
                      className="viz-text-strong"
                      style={HALO}
                      x={Math.min(width - 32, Math.max(x, 32))}
                      y={labelY}
                      textAnchor="middle"
                    >
                      {text}
                    </text>
                  </g>
                )
              })}
            </>
          )
        }}
      </Chart>
      <Legend
        items={[
          { label: "Combined", series: "ink" },
          { label: "A alone", series: 1, kind: "dash" },
          { label: "B alone", series: 2, kind: "dash" },
          { label: "Threshold", series: "muted", kind: "dash" },
        ]}
      />
    </div>
  )
}

function niceTimeTicks(tEnd: number) {
  const step = tEnd > 40 ? 10 : 5
  const ticks: number[] = []
  for (let t = 0; t <= tEnd; t += step) ticks.push(t)
  return ticks
}

function Bracket({ xs, y, from, to }: { xs: (v: number) => number; y: number; from: number; to: number }) {
  const x0 = xs(Math.min(from, to))
  const x1 = xs(Math.max(from, to))
  const delta = Math.abs(to - from)
  return (
    <g aria-hidden="true">
      <line className="viz-stroke-ink" x1={x0} x2={x1} y1={y} y2={y} strokeWidth={1.5} />
      <line className="viz-stroke-ink" x1={x0} x2={x0} y1={y - 4} y2={y + 4} strokeWidth={1.5} />
      <line className="viz-stroke-ink" x1={x1} x2={x1} y1={y - 4} y2={y + 4} strokeWidth={1.5} />
      <text className="viz-text-strong" style={HALO} x={Math.max(35, (x0 + x1) / 2)} y={y - 7} textAnchor="middle">
        {`Δ = ${delta.toFixed(1)} ms`}
      </text>
    </g>
  )
}
interface CreditRow {
  id: CreditId
  coincidences: readonly number[]
  e: number
  dw: number
  trace: { t: number; e: number }[]
}

const SERIES: Record<CreditId, 1 | 2 | "ink"> = { A: 1, B: 2, C: "ink" }

export function EligibilityChart({
  credit,
  rewardTime,
  feedback,
}: {
  credit: CreditRow[]
  rewardTime: number
  feedback: FeedbackMode
}) {
  const [a, b, c] = credit
  const label = `${feedback === "trace" ? "Eligibility traces" : "Activity indicators"} of three synapses over ${CREDIT_WINDOW_S} seconds. Reward at ${rewardTime.toFixed(1)} seconds gives synapse A ${a.dw.toFixed(2)}, synapse B ${b.dw.toFixed(2)}, synapse C ${c.dw.toFixed(2)} in units of eta.`

  return (
    <Chart label={label} height={224} margin={{ top: 34, left: 52, right: 22, bottom: 44 }}>
      {({ width, height }) => {
        const xs = linear([0, CREDIT_WINDOW_S], [0, width])
        const ys = linear([0, 1.1], [height - 6, 0])
        const path = (points: { t: number; e: number }[]) => linePath(points.map((p) => [xs(p.t), ys(p.e)]))
        const rx = xs(rewardTime)
        const anchor = rx < 70 ? "start" : rx > width - 70 ? "end" : "middle"
        return (
          <>
            <YAxis
              scale={ys}
              ticks={[0, 0.5, 1]}
              label={feedback === "trace" ? "Eligibility e(t)" : "Active now (0 or 1)"}
              grid
              gridWidth={width}
            />
            <XAxis scale={xs} y={height} ticks={[0, 1, 2, 3, 4, 5, 6, 7, 8]} label="Time (s)" />

            <line
              className="viz-stroke-muted"
              x1={rx}
              x2={rx}
              y1={-8}
              y2={height}
              strokeWidth={1.5}
              strokeDasharray="5 4"
            />
            <text className="viz-text-strong" style={HALO} x={rx} y={-14} textAnchor={anchor}>
              {`reward at ${rewardTime.toFixed(1)} s`}
            </text>

            <path className="viz-line viz-stroke-1" d={path(a.trace)} />
            <path className="viz-line viz-stroke-2" d={path(b.trace)} />
            <path className="viz-line viz-stroke-ink" d={path(c.trace)} strokeDasharray="4 3" />

            <text className="viz-text-strong" style={HALO} x={xs(0) + 9} y={ys(1) + 4}>
              A
            </text>
            <text className="viz-text-strong" style={HALO} x={xs(2) + 9} y={ys(1) + 4}>
              B
            </text>
            <text className="viz-text-strong" style={HALO} x={width} y={ys(0) - 9} textAnchor="end">
              C stays at 0
            </text>

            {credit.map((s) => (
              <circle key={s.id} className={`viz-dot viz-fill-${SERIES[s.id]}`} cx={rx} cy={ys(s.e)} r={5} />
            ))}
          </>
        )
      }}
    </Chart>
  )
}
