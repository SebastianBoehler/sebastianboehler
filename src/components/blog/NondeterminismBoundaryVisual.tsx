"use client"

import { useMemo, useState } from "react"
import { ConceptLab } from "@/components/blog/visuals/ConceptLab"
import { SegmentedChoice } from "@/components/blog/visuals/VisualPrimitives"
import { Chart, ChartTable, Legend, XAxis, YAxis } from "@/components/blog/visuals/chart/Chart"
import { Slider } from "@/components/blog/visuals/chart/Slider"
import { measuredGeneration, measuredNoise, measuredPrompts, showToken } from "@/components/blog/data/measuredLogits"
import {
  decide,
  divergenceCurve,
  flipProbability,
  makeRunDraws,
  samplingRunnerUpProbability,
  stepReaching,
} from "@/lib/viz/logitNoise"
import { mulberry32 } from "@/lib/viz/rng"
import { GenerationChart } from "./visuals/GenerationChart"
import { areaPath, linear, linePath } from "@/lib/viz/scale"

const RUNS = 100
const flipGaps = Array.from({ length: 61 }, (_, i) => i * 0.05)
const drive = measuredPrompts.drive.table.top
const ride = measuredPrompts.ride.table.top
const nearTie = [...measuredGeneration.nearTies].sort((a, b) => a.gap - b.gap)[4]
const PRESETS = [
  {
    id: "clear",
    label: `car vs ${showToken(drive[1].token)}`,
    gap: drive[0].logit - drive[1].logit,
    detail: "“I drove to work in my …”",
  },
  {
    id: "close",
    label: `${showToken(ride[0].token)} vs ${showToken(ride[1].token)}`,
    gap: ride[0].logit - ride[1].logit,
    detail: "“I rode to work on my …”",
  },
  {
    id: "tie",
    label: `${showToken(nearTie.leader)} vs ${showToken(nearTie.runner_up)}`,
    gap: nearTie.gap,
    detail: `Token ${nearTie.step} · “…${nearTie.context.replace(/\n/g, " ").trim()}”.`,
  },
] as const

const views = [
  { id: "single", label: "100 runs" },
  { id: "flip", label: "Flip odds" },
  { id: "gaps", label: "Gaps" },
  { id: "answer", label: "Answer" },
] as const

// With no noise, decide() breaks an exact tie in favour of the first token.
const greedyFlip = (gap: number, sigma: number) => (sigma === 0 ? 0 : flipProbability(gap, sigma))

export default function NondeterminismBoundaryVisual() {
  const [view, setView] = useState<(typeof views)[number]["id"]>("single")
  const [preset, setPreset] = useState<(typeof PRESETS)[number]>(PRESETS[2])
  const [gap, setGap] = useState<number>(preset.gap)
  const [sigma, setSigma] = useState(Math.round(measuredNoise.logitStd * 100) / 100)
  const [temperature, setTemperature] = useState(0)
  const [seed, setSeed] = useState(1)
  const single = view === "single"
  const answer = view === "answer" || view === "gaps"
  const expected = temperature === 0 ? greedyFlip(gap, sigma) : samplingRunnerUpProbability(gap, temperature)
  const draws = useMemo(() => makeRunDraws(mulberry32(seed * 104729), RUNS), [seed])
  const outcomes = draws.map((d) => decide(d, gap, sigma, temperature))
  const flips = outcomes.filter((o) => o === 1).length
  const gaps = measuredGeneration.gaps
  const curve = useMemo(() => divergenceCurve(gaps, sigma), [gaps, sigma])
  const noiseScale = sigma * Math.SQRT2
  const nearCount = gaps.filter((g) => g < noiseScale).length
  const half = stepReaching(curve, 0.5)
  const end = curve[curve.length - 1] ?? 0

  const result = single ? (
    <>
      <strong>
        The second token wins {flips} of {RUNS} simulations.
      </strong>{" "}
      {temperature ? "Sampling alone" : "Numerical noise alone"} predicts {(expected * 100).toFixed(1)}%.{" "}
      {sigma > 0 ? "Try turning the noise off." : "Increase the noise to compare."}
    </>
  ) : view === "flip" ? (
    <>
      With greedy decoding, noise reverses this decision <strong>{(greedyFlip(gap, sigma) * 100).toFixed(1)}%</strong> of the
      time. Widen the gap to protect the lead.
    </>
  ) : view === "gaps" ? (
    <>
      <strong>
        {nearCount} of {gaps.length} decisions
      </strong>{" "}
      have a gap smaller than one standard deviation of the simulated change in scores (√2 × noise).
    </>
  ) : (
    <>
      With independent noise at each token, <strong>{(end * 100).toFixed(1)}%</strong> of runs would leave the greedy path by
      token {gaps.length}. {half ? `Half diverge by token ${half}.` : "Fewer than half diverge."}
    </>
  )

  return (
    <ConceptLab
      title="When does the next token change?"
      action={<SegmentedChoice label="Experiment" choices={views} value={view} onChange={setView} />}
      result={result}
      data={
        view === "flip" ? (
          <ChartTable
            caption="Reversal probability by score gap"
            columns={["Gap (logits)", "Chance of reversal"]}
            rows={flipGaps
              .filter((_, i) => i % 6 === 0)
              .map((g) => [g.toFixed(2), `${(greedyFlip(g, sigma) * 100).toFixed(2)}%`])}
          />
        ) : (
          answer && (
            <ChartTable
              caption="Score gaps and modelled divergence"
              columns={["Token", "Gap", "Diverged"]}
              rows={gaps.map((g, i) => [i + 1, g.toFixed(4), (curve[i] * 100).toFixed(1) + "%"])}
            />
          )
        )
      }
      controls={
        <>
          {!answer && (
            <Slider label="Score gap" min={0} max={3} step={0.0001} value={gap} onChange={setGap} format={(v) => v.toFixed(4)} />
          )}
          <Slider label="Noise σ" min={0} max={0.3} step={0.005} value={sigma} onChange={setSigma} format={(v) => v.toFixed(3)} />
          {single && (
            <>
              <Slider
                label="Temperature"
                min={0}
                max={1}
                step={0.05}
                value={temperature}
                onChange={setTemperature}
                format={(v) => v.toFixed(2)}
              />
              <button className="lab-button" type="button" onClick={() => setSeed((s) => s + 1)}>
                Run again
              </button>
            </>
          )}
          {answer && <p>These score gaps come from one greedy answer. Adjust the noise to simulate rerunning it.</p>}
        </>
      }
    >
      {answer ? (
        <GenerationChart
          showGaps={view === "gaps"}
          gaps={gaps}
          noiseScale={noiseScale}
          nearCount={nearCount}
          curve={curve}
          end={end}
          sigma={sigma}
        />
      ) : (
        <>
          <SegmentedChoice
            label="Measured token pair"
            choices={PRESETS}
            value={preset.id}
            onChange={(id) => {
              const next = PRESETS.find((p) => p.id === id)!
              setPreset(next)
              setGap(next.gap)
            }}
          />
          <p>
            {preset.detail} Measured gap {preset.gap.toFixed(4)} logits.{gap !== preset.gap && " You’ve changed the gap."}
          </p>
          {single ? (
            <>
              <Legend
                items={[
                  { label: "Leader", series: 1, kind: "dot" },
                  { label: "Second token", series: 2, kind: "dot" },
                ]}
              />
              <div
                role="img"
                aria-label={`${RUNS} executions: ${RUNS - flips} emit the leading token and ${flips} emit the runner-up.`}
                className="mt-3 grid max-w-xl gap-1.5"
                style={{ gridTemplateColumns: "repeat(20, minmax(0, 1fr))" }}
              >
                {outcomes.map((outcome, i) => (
                  <span
                    key={i}
                    className={`block aspect-square rounded-full ${outcome === 1 ? "bg-[var(--viz-2)]" : "bg-[var(--viz-1)]"}`}
                    style={{ opacity: outcome === 1 ? 1 : 0.55 }}
                  />
                ))}
              </div>
            </>
          ) : (
            <FlipCurve gap={gap} sigma={sigma} />
          )}
        </>
      )}
    </ConceptLab>
  )
}

function FlipCurve({ gap, sigma }: { gap: number; sigma: number }) {
  const current = greedyFlip(gap, sigma)
  return (
    <Chart
      label={`Reversal probability against score gap for noise ${sigma.toFixed(3)}. At the current gap ${gap.toFixed(2)} it is ${(current * 100).toFixed(1)} percent.`}
      height={210}
      margin={{ top: 10, right: 20, bottom: 38, left: 52 }}
    >
      {({ width, height }) => {
        const sx = linear([0, 3], [0, width])
        const sy = linear([0, 0.5], [height, 0])
        const pts = flipGaps.map((g) => [sx(g), sy(greedyFlip(g, sigma))] as const)
        return (
          <>
            <YAxis scale={sy} ticks={[0, 0.25, 0.5]} format={(v) => `${v * 100}%`} grid gridWidth={width} label="reversed" />
            <XAxis scale={sx} y={height} ticks={[0, 1, 2, 3]} label="gap between the top two scores (logits)" />
            <path className="viz-wash viz-fill-1" d={areaPath(pts, height)} />
            <path className="viz-line viz-stroke-1" d={linePath(pts)} />
            <circle className="viz-dot viz-fill-2" cx={sx(gap)} cy={sy(current)} r={6} />
            <text className="viz-text-strong" x={Math.min(sx(gap) + 12, width - 90)} y={Math.max(12, sy(current) - 12)}>
              {(current * 100).toFixed(1)}% here
            </text>
          </>
        )
      }}
    </Chart>
  )
}
