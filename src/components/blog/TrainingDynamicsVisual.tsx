"use client"

import { useMemo, useState } from "react"
import { ConceptLab } from "@/components/blog/visuals/ConceptLab"
import { SegmentedChoice } from "./visuals/VisualPrimitives"
import { Chart, ChartTable, Legend } from "./visuals/chart/Chart"
import { Slider } from "./visuals/chart/Slider"
import { LossChart, ParameterSpace, type Sim } from "./visuals/TrainingCharts"
import { formatNumber } from "@/lib/viz/scale"
import {
  BATCH_SIZES,
  LEARNING_RATES,
  N_RUNS,
  getProblem,
  predictSpread,
  runEnsemble,
  runGd,
  stabilityLimit,
  type Schedule,
} from "@/lib/viz/sgdDynamics"

type ViewId = "whole" | "zoom"

const SCHEDULE_CHOICES = [
  { id: "constant", label: "Constant" },
  { id: "cosine", label: "Cosine" },
] as const

const views = [
  { id: "whole", label: "Path" },
  { id: "zoom", label: "Close up" },
  { id: "loss", label: "Loss" },
] as const
const DEFAULT_ETA_INDEX = LEARNING_RATES.indexOf(0.1)
export default function TrainingDynamicsVisual() {
  const problem = getProblem()
  const [batch, setBatch] = useState(1)
  const [etaIndex, setEtaIndex] = useState(DEFAULT_ETA_INDEX)
  const [steps, setSteps] = useState(300)
  const [momentum, setMomentum] = useState(0)
  const [schedule, setSchedule] = useState<Schedule>("constant")
  const [seed, setSeed] = useState(1)
  const [view, setView] = useState<ViewId | "loss">("whole")
  const [showCloud, setShowCloud] = useState(true)

  const eta = LEARNING_RATES[etaIndex]
  const batchSize = BATCH_SIZES[batch]

  const sim = useMemo(() => {
    const options = { eta, batch: batchSize, steps, momentum, schedule, seed }
    const ensemble = runEnsemble(problem, options, N_RUNS)
    const gd = runGd(problem, { eta, steps, momentum, schedule })
    const prediction = predictSpread(problem, { eta, batch: batchSize, steps, momentum, schedule })
    return { ensemble, gd, prediction }
  }, [problem, eta, batchSize, steps, momentum, schedule, seed])

  const { ensemble, gd, prediction } = sim
  const limit = stabilityLimit(problem, momentum)
  const gdDiverged = gd.diverged
  const sgdDivergedRuns = ensemble.divergedCount
  const anyDiverged = gdDiverged || sgdDivergedRuns > 0

  const result = gdDiverged ? (
    "Even the full batch overshoots. Reduce the learning rate and watch the path settle."
  ) : anyDiverged ? (
    `${sgdDivergedRuns} of ${N_RUNS} runs diverged. Try a larger batch or a smaller step.`
  ) : view === "loss" ? (
    `After ${steps} steps, excess loss is ${fmt(ensemble.first.excess[steps])} for this run and ${fmt(gd.excess[steps])} with the full batch. The plot stops at 10⁻⁶.`
  ) : (
    <>
      RMS distance from the minimum over {N_RUNS} runs is <strong>{fmt(ensemble.rmsSpread)}</strong>.
      {prediction && ` Theory predicts ${fmt(prediction.rms)}.`}{" "}
      {batchSize === 256 ? "All runs use the same data at every step." : "Try a larger batch."}
    </>
  )

  return (
    <ConceptLab
      title="Why does SGD keep moving?"
      action={<SegmentedChoice label="Plot" choices={views} value={view} onChange={setView} />}
      result={result}
      data={
        <ChartTable
          caption="Excess loss L minus L_min at selected steps"
          columns={["Step", "Full-batch GD", "SGD (drawn run)", `Mean of ${N_RUNS} runs`, "Theory"]}
          rows={tableRows(sim, steps)}
        />
      }
      controls={
        <>
          <Slider
            label="Batch size"
            value={batch}
            min={0}
            max={BATCH_SIZES.length - 1}
            onChange={setBatch}
            format={(i) => String(BATCH_SIZES[i])}
          />
          <Slider
            label="Learning rate"
            value={etaIndex}
            min={0}
            max={LEARNING_RATES.length - 1}
            onChange={setEtaIndex}
            format={(i) => formatNumber(LEARNING_RATES[i], 3)}
          />
          <Slider
            label="Momentum"
            value={momentum}
            min={0}
            max={0.95}
            step={0.05}
            onChange={setMomentum}
            format={(v) => formatNumber(v, 2)}
          />
          <Slider label="Steps" value={steps} min={50} max={600} step={50} onChange={setSteps} />

          <div className="lab-extra">
            <SegmentedChoice
              label="Learning rate schedule"
              choices={SCHEDULE_CHOICES}
              value={schedule}
              onChange={setSchedule}
            />
            {view !== "loss" && (
              <button
                type="button"
                className="lab-button"
                aria-pressed={showCloud}
                onClick={() => setShowCloud(!showCloud)}
              >
                {showCloud ? "Hide" : "Show"} dots
              </button>
            )}
            <button type="button" className="lab-button" disabled={batchSize === 256} onClick={() => setSeed((s) => s + 1)}>
              Resample
            </button>
          </div>
        </>
      }
    >
      <Chart
        height={215}
        margin={{ left: 50, right: view === "loss" ? 68 : 18 }}
        label={view === "loss" ? "Excess loss on a log scale by step" : "Parameter paths over contours of equal loss"}
      >
        {(inner) =>
          view === "loss" ? (
            <LossChart inner={inner} steps={steps} sim={sim} />
          ) : (
            <ParameterSpace
              problem={problem}
              inner={inner}
              view={view}
              showCloud={showCloud}
              sim={sim}
              gdDiverged={gdDiverged}
              anyDiverged={anyDiverged}
            />
          )
        }
      </Chart>
      <Legend
        items={[
          { label: "SGD", series: 1 },
          { label: "Full batch", series: "ink" },
          ...(showCloud && view !== "loss" && !anyDiverged ? [{ label: "Ends", series: 2, kind: "dot" } as const] : []),
          ...(prediction && !anyDiverged
            ? [{ label: view === "loss" ? "Expected loss" : "2σ", series: "muted", kind: "dash" } as const]
            : []),
        ]}
      />
      <p className="text-xs hidden sm:block">
        Full-batch descent is stable below {formatNumber(limit, 2)} at a constant rate.
      </p>
    </ConceptLab>
  )
}

function fmt(value: number): string {
  if (!Number.isFinite(value)) return "—"
  if (value === 0) return "0"
  const a = Math.abs(value)
  if (a < 1e-3) return value.toExponential(1).replace("e-", "e−")
  if (a < 0.1) return value.toPrecision(2)
  if (a < 10) return value.toPrecision(3)
  return value.toFixed(1)
}

function tableRows(sim: Sim, steps: number) {
  const { gd, ensemble, prediction } = sim
  const picks: number[] = []
  const stride = Math.max(1, Math.round(steps / 12))
  for (let t = 0; t < steps; t += stride) picks.push(t)
  picks.push(steps)
  return picks.map((t) => [
    t,
    fmt(gd.excess[t]),
    fmt(ensemble.first.excess[t]),
    fmt(ensemble.meanExcess[t]),
    prediction ? fmt(prediction.excess[t]) : "—",
  ])
}
