"use client"

import { useMemo, useState } from "react"
import { ConceptLab } from "@/components/blog/visuals/ConceptLab"
import { SegmentedChoice } from "@/components/blog/visuals/VisualPrimitives"
import { ChartTable, Legend } from "@/components/blog/visuals/chart/Chart"
import { Slider } from "./visuals/chart/Slider"
import { formatNumber } from "@/lib/viz/scale"
import { MainChart, SweepChart, T_CLIP, type LawId } from "./visuals/OscillatorCharts"
import {
  EVAL_GRID,
  LAMBDA_INDEX_MAX,
  OBS_END,
  SLIGHTLY_WRONG_LAW,
  TRUE_LAW,
  T_MAX,
  WRONG_DAMPING_LAW,
  dataSystem,
  evaluate,
  lambdaFromIndex,
  makeSensors,
  metricsFor,
  solveFit,
  sweepOutsideRmse,
  trueSolution,
  type Law,
} from "@/lib/viz/physicsInformed"

const LAW_CHOICES = [
  { id: "correct", label: "Correct" },
  { id: "stiffness", label: "Too stiff" },
  { id: "damping", label: "More drag" },
] as const

const LAWS: Record<LawId, { law: Law; name: string; note: string }> = {
  correct: {
    law: TRUE_LAW,
    name: "the correct law",
    note: "Try a stiffer spring.",
  },
  stiffness: {
    law: SLIGHTLY_WRONG_LAW,
    name: "a slightly wrong law (k = 6.0)",
    note: "The spring is 50% too stiff (k = 6), favouring faster oscillations.",
  },
  damping: {
    law: WRONG_DAMPING_LAW,
    name: "a wrong-damping law (c = 1.2)",
    note: "Tripling damping to 1.2 favours a faster decay.",
  },
}

const DEFAULT_LAMBDA_INDEX = 20
function formatLambda(lambda: number): string {
  if (lambda === 0) return "0"
  if (lambda < 0.01) {
    const exp = Math.floor(Math.log10(lambda) + 1e-9)
    const mant = lambda / 10 ** exp
    return Math.abs(mant - 1) < 0.02 ? `1e${exp}` : `${formatNumber(mant, 1)}e${exp}`
  }
  if (lambda >= 100) return String(Math.round(lambda))
  return formatNumber(lambda, lambda < 1 ? 3 : 2)
}

function fmtErr(v: number): string {
  if (v >= 10) return v.toFixed(1)
  if (v >= 1) return v.toFixed(2)
  if (v >= 0.01) return v.toFixed(3)
  return v.toFixed(4)
}

export default function PhysicsInformedVisual() {
  const [lambdaIndex, setLambdaIndex] = useState(DEFAULT_LAMBDA_INDEX)
  const [lawId, setLawId] = useState<LawId>("correct")
  const [n, setN] = useState(8)
  const [sigma, setSigma] = useState(0.08)
  const [seed, setSeed] = useState(1)

  const lambda = lambdaFromIndex(lambdaIndex)
  const law = LAWS[lawId]

  // everything below depends only on the sensor draw
  const draw = useMemo(() => {
    const sensors = makeSensors(seed, n, sigma)
    const system = dataSystem(sensors)
    const dataW = solveFit(system, 0, TRUE_LAW)
    const dataCurve = evaluate(dataW, EVAL_GRID)
    return {
      sensors,
      system,
      dataCurve,
      dataMetrics: metricsFor(dataW),
      sweep: sweepOutsideRmse(sensors),
    }
  }, [seed, n, sigma])

  const physics = useMemo(() => {
    const w = solveFit(draw.system, lambda, law.law)
    return { curve: evaluate(w, EVAL_GRID), metrics: metricsFor(w) }
  }, [draw, lambda, law])

  const truth = useMemo(() => EVAL_GRID.map((t) => trueSolution(t)), [])
  const dataPeak = Math.max(...draw.dataCurve.u.map(Math.abs))

  const [plot, setPlot] = useState<"motion" | "error">("motion")
  const tableRows = useMemo(() => {
    const rows: (string | number)[][] = []
    for (let t = 0; t <= T_MAX + 1e-9; t += 0.5) {
      const i = Math.round(t / 0.05)
      rows.push([
        formatNumber(t, 1),
        formatNumber(truth[i], 3),
        formatNumber(draw.dataCurve.u[i], 3),
        formatNumber(physics.curve.u[i], 3),
      ])
    }
    return rows
  }, [truth, draw, physics])

  const mainLabel = `Displacement u over time from 0 to 10 seconds. Sensors exist only from 0 to ${OBS_END} seconds. The data-only fit has error ${fmtErr(draw.dataMetrics.rmseOutside)} outside that window; the physics-informed fit with ${law.name} at weight ${formatLambda(lambda)} has error ${fmtErr(physics.metrics.rmseOutside)}.`

  const sweepLabel = `Error outside the sensor window against physics weight on log axes. The correct law falls to about ${fmtErr(draw.sweep[LAMBDA_INDEX_MAX - 1].correct)} and stays there; a wrong law levels off at ${fmtErr(draw.sweep[LAMBDA_INDEX_MAX - 1].slightlyWrong)} (k = 6) or ${fmtErr(draw.sweep[LAMBDA_INDEX_MAX - 1].wrongDamping)} (c = 1.2); data only is ${fmtErr(draw.dataMetrics.rmseOutside)}.`

  return (
    <ConceptLab
      title="How will the spring move?"
      action={
        <SegmentedChoice
          label="Plot"
          choices={[
            { id: "motion", label: "Motion" },
            { id: "error", label: "Error vs weight" },
          ]}
          value={plot}
          onChange={setPlot}
        />
      }
      controls={
        <>
          <SegmentedChoice label="Law used in the penalty" choices={LAW_CHOICES} value={lawId} onChange={setLawId} />
          <Slider
            label="Weight λ"
            value={lambdaIndex}
            min={0}
            max={LAMBDA_INDEX_MAX}
            onChange={setLambdaIndex}
            format={(i) => `${formatLambda(lambdaFromIndex(i))}`}
          />
          <Slider label="Sensors" value={n} min={4} max={24} onChange={setN} format={(v) => `n = ${v}`} />
          <Slider
            label="Sensor noise"
            value={sigma}
            min={0}
            max={0.3}
            step={0.01}
            onChange={setSigma}
            format={(v) => `σ = ${formatNumber(v, 2)}`}
          />

          <button type="button" className="lab-button" onClick={() => setSeed((s) => s + 1)}>
            Resample
          </button>
        </>
      }
      result={
        <>
          Error after {OBS_END} s is <strong>{fmtErr(physics.metrics.rmseOutside)}</strong> with the law,{" "}
          {fmtErr(draw.dataMetrics.rmseOutside)} without.{" "}
          {lambda === 0 ? "At zero weight both fits coincide. Increase λ to apply the law." : law.note}
        </>
      }
      data={
        plot === "motion" ? (
          <ChartTable
            caption="True solution, data-only fit and physics-informed fit every 0.5 seconds"
            columns={["t (s)", "True u", "Data only", "Physics-informed"]}
            rows={tableRows}
          />
        ) : (
          <ChartTable
            summary="View weight sweep as a table"
            caption="Error outside the sensor window for each penalty law and physics weight"
            columns={["λ", "Correct law", "Wrong k=6", "Wrong c=1.2"]}
            rows={draw.sweep.map((p) => [
              formatLambda(p.lambda),
              fmtErr(p.correct),
              fmtErr(p.slightlyWrong),
              fmtErr(p.wrongDamping),
            ])}
          />
        )
      }
    >
      {plot === "motion" ? (
        <>
          <MainChart label={mainLabel} truth={truth} draw={draw} physicsU={physics.curve.u} />
          <Legend
            items={[
              { label: "Sensors", series: "ink", kind: "dot" },
              { label: "True motion", series: "ink", kind: "dash" },
              { label: "Data only", series: 2 },
              { label: "With law", series: 1 },
            ]}
          />
          {dataPeak > T_CLIP && <p className="text-xs">Data-only fit goes off scale (peak {formatNumber(dataPeak, 1)}).</p>}
        </>
      ) : (
        <>
          <SweepChart label={sweepLabel} draw={draw} lambdaIndex={lambdaIndex} lawId={lawId} />
          <p className="text-xs">The dot marks the selected positive weight. Both axes use log scales.</p>
        </>
      )}
    </ConceptLab>
  )
}
