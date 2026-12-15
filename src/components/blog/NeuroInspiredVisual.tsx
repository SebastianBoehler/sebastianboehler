"use client"

import { useMemo, useState } from "react"
import { ConceptLab } from "@/components/blog/visuals/ConceptLab"
import { SegmentedChoice } from "@/components/blog/visuals/VisualPrimitives"
import { ChartTable } from "@/components/blog/visuals/chart/Chart"
import { Slider } from "@/components/blog/visuals/chart/Slider"
import { MembraneChart, EligibilityChart } from "./visuals/NeuronCharts"
import {
  CREDIT_SYNAPSES,
  CREDIT_WINDOW_S,
  LOG_VELOCITY_MAX,
  LOG_VELOCITY_MIN,
  MYELIN_WINDOW_MS,
  SYNAPSE_WINDOW_MS,
  V_THRESHOLD_MV,
  eligibilityFor,
  eligibilityTrace,
  simulateMyelin,
  simulateSynapse,
  velocityFromLog,
  voltageAt,
  weightChange,
  type FeedbackMode,
  type LifRun,
} from "@/lib/viz/neuroLearning"

type Mechanism = "synapse" | "myelin" | "credit"

const mechanismChoices = [
  { id: "synapse", label: "Synapse" },
  { id: "myelin", label: "Myelin" },
  { id: "credit", label: "Credit" },
] as const

const feedbackChoices = [
  { id: "trace", label: "With trace" },
  { id: "instant", label: "Without trace" },
] as const

const mv = (v: number, digits = 1) => `${v.toFixed(digits).replace("-", "−")} mV`
const ms = (v: number, digits = 1) => `${v.toFixed(digits)} ms`
const sec = (v: number, digits = 1) => `${v.toFixed(digits)} s`
const velocityLabel = (v: number) => `${v < 10 ? v.toFixed(2).replace(/\.?0+$/, "") : v.toFixed(0)}\u00a0m/\u2060s`

export default function NeuroInspiredVisual() {
  const [mechanism, setMechanism] = useState<Mechanism>("synapse")
  const [wA, setWA] = useState(6)
  const [wB, setWB] = useState(6)
  const [logV, setLogV] = useState(0)
  const [rewardTime, setRewardTime] = useState(1)
  const [feedback, setFeedback] = useState<FeedbackMode>("trace")

  const vB = velocityFromLog(logV)

  const synapse = useMemo(() => simulateSynapse(wA, wB), [wA, wB])
  const myelin = useMemo(() => simulateMyelin({ vB }), [vB])

  const credit = useMemo(
    () =>
      CREDIT_SYNAPSES.map((s) => ({
        ...s,
        e: eligibilityFor(feedback, rewardTime, s.coincidences),
        dw: weightChange(feedback, rewardTime, s.coincidences),
        trace: eligibilityTrace(feedback, s.coincidences),
      })),
    [feedback, rewardTime],
  )

  const timing = mechanism === "myelin"
  const { run, alone } = timing ? myelin : synapse
  const tEnd = timing ? MYELIN_WINDOW_MS : SYNAPSE_WINDOW_MS
  const verdict = run.fired ? `It fires at ${ms(run.spikeTimes[0])}.` : "It stays below threshold."
  const action = <SegmentedChoice label="Mechanism" choices={mechanismChoices} value={mechanism} onChange={setMechanism} />

  if (mechanism === "credit")
    return (
      <ConceptLab
        title="Who gets credit for the reward?"
        action={action}
        controls={
          <>
            <Slider
              label="Reward at"
              value={rewardTime}
              min={0}
              max={6}
              step={0.1}
              onChange={setRewardTime}
              format={(v) => sec(v)}
            />
            <SegmentedChoice label="Feedback type" choices={feedbackChoices} value={feedback} onChange={setFeedback} />
          </>
        }
        result={
          <>
            <strong>Weight changes in learning rate units</strong> ·{" "}
            {credit.map((c) => `${c.id} +${c.dw.toFixed(2)}`).join(", ")}.
            {feedback === "trace"
              ? " Recent activity leaves a trace that fades before the reward arrives."
              : " Only activity at the time of reward counts."}
          </>
        }
        data={
          <ChartTable
            caption={
              feedback === "trace"
                ? "Eligibility trace of each synapse over time"
                : "Whether each synapse is active over time (no trace)"
            }
            columns={[
              "Time (s)",
              feedback === "trace" ? "e, synapse A" : "active, A",
              feedback === "trace" ? "e, synapse B" : "active, B",
              feedback === "trace" ? "e, synapse C" : "active, C",
            ]}
            rows={creditRows(feedback, rewardTime)}
          />
        }
      >
        <EligibilityChart credit={credit} rewardTime={rewardTime} feedback={feedback} />
      </ConceptLab>
    )

  return (
    <ConceptLab
      title={timing ? "Can timing alone trigger a spike?" : "Will these two inputs trigger a spike?"}
      action={action}
      controls={
        timing ? (
          <Slider
            label="Speed of B"
            value={logV}
            min={LOG_VELOCITY_MIN}
            max={LOG_VELOCITY_MAX}
            step={0.01}
            onChange={setLogV}
            format={(s) => velocityLabel(velocityFromLog(s))}
          />
        ) : (
          <>
            <Slider
              label="Input A"
              value={wA}
              min={0}
              max={12}
              step={0.5}
              onChange={setWA}
              format={(v) => `${v.toFixed(1)} mV`}
            />
            <Slider
              label="Input B"
              value={wB}
              min={0}
              max={12}
              step={0.5}
              onChange={setWB}
              format={(v) => `${v.toFixed(1)} mV`}
            />
          </>
        )
      }
      result={
        <>
          <strong>{verdict}</strong> Peak voltage is {mv(run.peakMv)}.
          {timing
            ? ` The signals arrive ${ms(myelin.delta)} apart. At 9 mV each they must arrive within ${ms(myelin.critical!, 2)} of each other.`
            : ` A starts to fade 4 ms before B arrives. Try setting both to 9 mV, then lower B.`}
        </>
      }
      data={
        <ChartTable
          caption="Membrane potential after each input and reset"
          columns={["Time (ms)", "Combined (mV)", "A only", "B only"]}
          rows={lifRows(run, alone, tEnd)}
        />
      }
    >
      <MembraneChart
        run={run}
        alone={alone}
        tEnd={tEnd}
        bracket={timing ? { from: myelin.tA, to: myelin.tB } : undefined}
        label={`Membrane voltage over ${tEnd} ms. Threshold ${V_THRESHOLD_MV} mV. ${verdict}`}
      />
    </ConceptLab>
  )
}

function lifRows(run: LifRun, alone: { A: LifRun; B: LifRun }, tEnd: number) {
  const times = new Set<number>()
  for (let t = 0; t <= tEnd; t += 2) times.add(t)
  for (const event of run.events) times.add(Number(event.t.toFixed(3)))
  return Array.from(times)
    .sort((a, b) => a - b)
    .map((t) => [
      t.toFixed(t % 1 === 0 ? 0 : 2),
      voltageAt(run, t).toFixed(2),
      voltageAt(alone.A, t).toFixed(2),
      voltageAt(alone.B, t).toFixed(2),
    ])
}

function creditRows(feedback: FeedbackMode, rewardTime: number) {
  const times = new Set<number>()
  for (let t = 0; t <= CREDIT_WINDOW_S; t += 0.5) times.add(t)
  times.add(Number(rewardTime.toFixed(1)))
  return Array.from(times)
    .sort((x, y) => x - y)
    .map((t) => [
      `${t.toFixed(1)}${t === Number(rewardTime.toFixed(1)) ? " (reward)" : ""}`,
      ...CREDIT_SYNAPSES.map((s) => eligibilityFor(feedback, t, s.coincidences).toFixed(3)),
    ])
}
