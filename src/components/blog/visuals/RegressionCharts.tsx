import { useId } from "react"
import { Chart, XAxis, YAxis } from "./chart/Chart"
import { GRID, MAX_ROUNDS, PLOT_RANGE, TRAIN_RANGE, trueFunction, type Dataset, type BoostingRun } from "@/lib/viz/boosting"
import { linePath, linear } from "@/lib/viz/scale"

const Y_DOMAIN: readonly [number, number] = [-4.5, 4.5]
const halo = {
  paintOrder: "stroke",
  stroke: "var(--viz-surface)",
  strokeWidth: 3,
  strokeLinejoin: "round",
} as const

const fix = (v: number, d = 2) => v.toFixed(d)

/**
 * Round pixel coordinates to 0.01 px. Math.sin / Math.log can differ in the last bit between the
 * server's and the browser's JS engine; unrounded attributes would then trigger a hydration mismatch.
 */
const snap = (scale: (v: number) => number) => (v: number) => Math.round(scale(v) * 100) / 100
const r2 = (v: number) => Math.round(v * 100) / 100

export function FitChart({
  model,
  chartLabel,
  train,
  valid,
  y,
  vy,
  view,
}: {
  model: string
  chartLabel: string
  train: Dataset
  valid: Dataset
  y: number[]
  vy: number[]
  view: { train: ArrayLike<number>; grid: ArrayLike<number>; prev: ArrayLike<number> | null }
}) {
  const clipId = `plot-${useId().replace(/[^a-zA-Z0-9]/g, "")}`
  return (
    <Chart label={chartLabel} height={214} margin={{ right: 62, left: 44 }}>
      {({ width, height }) => {
        const xScale = linear(PLOT_RANGE, [0, width])
        const yScale = linear(Y_DOMAIN, [height, 0])
        const xs = snap(xScale)
        const ys = snap(yScale)
        const showResiduals = model === "boosting"
        const last = GRID.length - 1
        let modelLabelY = ys(view.grid[last])
        let truthLabelY = ys(trueFunction(GRID[last]))
        if (Math.abs(modelLabelY - truthLabelY) < 14) {
          const mid = (modelLabelY + truthLabelY) / 2
          if (modelLabelY <= truthLabelY) {
            modelLabelY = mid - 8
            truthLabelY = mid + 8
          } else {
            modelLabelY = mid + 8
            truthLabelY = mid - 8
          }
        }
        const clampY = (v: number) => r2(Math.max(8, Math.min(height - 8, v)))

        return (
          <>
            <defs>
              <clipPath id={clipId}>
                <rect x={0} y={0} width={width} height={height} />
              </clipPath>
            </defs>
            <rect x={0} y={0} width={xs(TRAIN_RANGE[0])} height={height} className="viz-fill-muted viz-wash" />
            <rect
              x={xs(TRAIN_RANGE[1])}
              y={0}
              width={width - xs(TRAIN_RANGE[1])}
              height={height}
              className="viz-fill-muted viz-wash"
            />
            <YAxis scale={yScale} grid gridWidth={width} label="y" />
            <XAxis scale={xScale} y={height} ticks={[0, 2, 4, 6, 8, 10, 12]} label="x" />
            <text
              className="viz-text"
              style={halo}
              transform={`translate(${xs(PLOT_RANGE[0]) + (xs(TRAIN_RANGE[0]) - xs(PLOT_RANGE[0])) / 2 + 4},6) rotate(90)`}
              aria-hidden="true"
            >
              unseen
            </text>
            <text
              className="viz-text"
              style={halo}
              transform={`translate(${xs(TRAIN_RANGE[1]) + (width - xs(TRAIN_RANGE[1])) / 2 + 4},6) rotate(90)`}
              aria-hidden="true"
            >
              unseen
            </text>

            <g clipPath={`url(#${clipId})`}>
              {showResiduals
                ? train.x.map((x, i) => (
                    <line
                      key={i}
                      x1={xs(x)}
                      x2={xs(x)}
                      y1={ys(y[i])}
                      y2={ys(view.train[i])}
                      className="viz-stroke-muted"
                      strokeWidth={1.5}
                      opacity={0.85}
                    />
                  ))
                : null}
              <path
                d={linePath(GRID.map((x) => [xs(x), ys(trueFunction(x))] as const))}
                className="viz-line viz-stroke-ink"
                strokeWidth={1.25}
                strokeDasharray="5 4"
              />
              {view.prev ? (
                <path
                  d={linePath(GRID.map((x, i) => [xs(x), ys(view.prev![i])] as const))}
                  className="viz-line viz-stroke-2"
                  strokeWidth={1.5}
                  opacity={0.75}
                />
              ) : null}
              <path
                d={linePath(GRID.map((x, i) => [xs(x), ys(view.grid[i])] as const))}
                className="viz-line viz-stroke-1"
              />
              {valid.x.map((x, i) => (
                <circle
                  key={`v${i}`}
                  cx={xs(x)}
                  cy={ys(vy[i])}
                  r={2.3}
                  opacity={0.45}
                  fill="none"
                  className="viz-stroke-muted"
                  strokeWidth={1.25}
                />
              ))}
              {train.x.map((x, i) => (
                <circle key={`t${i}`} cx={xs(x)} cy={ys(y[i])} r={2.6} className="viz-fill-ink" opacity={0.64} />
              ))}
            </g>

            <text className="viz-text-strong" x={width + 6} y={clampY(modelLabelY)} dy="0.32em">
              {model}
            </text>
            <text className="viz-text-strong" x={width + 6} y={clampY(truthLabelY)} dy="0.32em">
              true f
            </text>
          </>
        )
      }}
    </Chart>
  )
}

export function ErrorChart({ boostRun, m }: { boostRun: BoostingRun; m: number }) {
  const { bestRound } = boostRun
  const bestValid = boostRun.validRmse[bestRound]
  return (
    <Chart
      label={`Training and validation RMSE for each boosting round from 0 to ${MAX_ROUNDS}. Training RMSE falls steadily to ${fix(boostRun.trainRmse[MAX_ROUNDS])}. Validation RMSE is lowest at round ${bestRound} (${fix(bestValid)}) and ends at ${fix(boostRun.validRmse[MAX_ROUNDS])}. The current round is ${m}.`}
      height={214}
      margin={{ top: 16, bottom: 40, right: 74, left: 44 }}
    >
      {({ width, height }) => {
        const xScale = linear([0, MAX_ROUNDS], [0, width])
        const top = Math.max(boostRun.trainRmse[0], boostRun.validRmse[0]) * 1.05
        const yScale = linear([0, top], [height, 0])
        const xs = snap(xScale)
        const ys = snap(yScale)
        const trainPts = boostRun.trainRmse.map((v, i) => [xs(i), ys(v)] as const)
        const validPts = boostRun.validRmse.map((v, i) => [xs(i), ys(v)] as const)
        const bx = xs(bestRound)
        const by = ys(bestValid)
        const anchorEnd = bx > width * 0.6
        return (
          <>
            <YAxis scale={yScale} ticks={yScale.ticks(3)} grid gridWidth={width} label="RMSE" />
            <XAxis scale={xScale} y={height} ticks={[0, 50, 100, 150, 200]} label="boosting round" />
            <path d={linePath(trainPts)} className="viz-line viz-stroke-1" />
            <path d={linePath(validPts)} className="viz-line viz-stroke-2" strokeDasharray="6 3" />
            <line x1={xs(m)} x2={xs(m)} y1={0} y2={height} className="viz-stroke-ink" strokeWidth={1} />
            <circle cx={xs(m)} cy={ys(boostRun.trainRmse[m])} r={4} className="viz-dot viz-fill-1" />
            <circle cx={xs(m)} cy={ys(boostRun.validRmse[m])} r={4} className="viz-dot viz-fill-2" />
            <circle cx={bx} cy={by} r={7} fill="none" className="viz-stroke-ink" strokeWidth={1.5} />
            <text
              className="viz-text-strong"
              style={halo}
              x={bx + (anchorEnd ? -10 : 10)}
              y={Math.max(10, by - 22)}
              textAnchor={anchorEnd ? "end" : "start"}
            >
              best {bestRound}
            </text>
            <text className="viz-text" x={Math.min(Math.max(xs(m), 18), width - 18)} y={-4} textAnchor="middle">
              round {m}
            </text>
            <text className="viz-text-strong" x={width + 6} y={ys(boostRun.trainRmse[MAX_ROUNDS])} dy="0.32em">
              train
            </text>
            <text
              className="viz-text-strong"
              x={width + 6}
              y={Math.min(ys(boostRun.validRmse[MAX_ROUNDS]), ys(boostRun.trainRmse[MAX_ROUNDS]) - 11)}
              dy="0.32em"
            >
              validation
            </text>
          </>
        )
      }}
    </Chart>
  )
}
