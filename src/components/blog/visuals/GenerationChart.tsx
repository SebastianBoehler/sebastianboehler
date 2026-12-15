import { Chart, XAxis, YAxis } from "./chart/Chart"
import { areaPath, formatNumber, linear, linePath } from "@/lib/viz/scale"

interface GenerationChartProps {
  showGaps: boolean
  gaps: readonly number[]
  noiseScale: number
  nearCount: number
  curve: readonly number[]
  end: number
  sigma: number
}

export function GenerationChart({ showGaps, gaps, noiseScale, nearCount, curve, end, sigma }: GenerationChartProps) {
  return showGaps ? (
    <Chart
      label={`Top-two score gap at each of ${gaps.length} steps of a greedy answer, on a log axis. ${nearCount} steps have a gap smaller than the noise scale ${noiseScale.toFixed(2)}.`}
      height={230}
      margin={{ top: 10, right: 20, bottom: 38, left: 52 }}
    >
      {({ width, height }) => {
        const sx = linear([0, gaps.length], [0, width])
        const sy = linear([-3, 2], [height, 0])
        const logGap = (g: number) => Math.log10(Math.max(g, 1e-3))
        const decades = [-3, -2, -1, 0, 1, 2]
        return (
          <>
            <YAxis
              scale={sy}
              ticks={decades}
              format={(v) => formatNumber(10 ** v, 3)}
              grid
              gridWidth={width}
              label="gap (logits, log scale)"
            />
            <XAxis scale={sx} y={height} ticks={[0, 60, 120, 180, 240]} label="token position in the answer" />
            {noiseScale > 0 ? (
              <>
                <rect
                  x={0}
                  width={width}
                  y={sy(logGap(noiseScale))}
                  height={height - sy(logGap(noiseScale))}
                  className="viz-fill-2 viz-wash"
                />
                <text className="viz-text" x={width - 4} y={sy(logGap(noiseScale)) - 6} textAnchor="end">
                  noise scale
                </text>
              </>
            ) : null}
            {gaps.map((g, i) => (
              <circle
                key={i}
                className={`viz-dot ${g < noiseScale && noiseScale > 0 ? "viz-fill-2" : "viz-fill-muted"}`}
                cx={sx(i + 1)}
                cy={sy(logGap(g))}
                r={g < noiseScale && noiseScale > 0 ? 4 : 3}
                fillOpacity={g < noiseScale && noiseScale > 0 ? 1 : 0.55}
              />
            ))}
          </>
        )
      }}
    </Chart>
  ) : (
    <Chart
      label={`Cumulative probability that a run has diverged from the noiseless greedy answer, reaching ${(end * 100).toFixed(0)} percent by the end for noise ${sigma.toFixed(3)}.`}
      height={230}
      margin={{ top: 10, right: 20, bottom: 38, left: 52 }}
    >
      {({ width, height }) => {
        const sx = linear([0, gaps.length], [0, width])
        const sy = linear([0, 1], [height, 0])
        const pts = curve.map((p, i) => [sx(i + 1), sy(p)] as const)
        return (
          <>
            <YAxis scale={sy} ticks={[0, 0.5, 1]} format={(v) => `${v * 100}%`} grid gridWidth={width} label="diverged" />
            <XAxis scale={sx} y={height} ticks={[0, 60, 120, 180, 240]} label="token position" />
            <path className="viz-wash viz-fill-1" d={areaPath(pts, height)} />
            <path className="viz-line viz-stroke-1" d={linePath(pts)} />
          </>
        )
      }}
    </Chart>
  )
}
