"use client"

import { useState } from "react"
import { ConceptLab } from "@/components/blog/visuals/ConceptLab"
import { BarRows } from "@/components/blog/visuals/chart/BarRows"
import { Chart, ChartTable, Legend, XAxis, YAxis } from "@/components/blog/visuals/chart/Chart"
import { SegmentedChoice } from "./visuals/VisualPrimitives"
import { linear, linePath } from "@/lib/viz/scale"

/**
 * Data: Roediger & Karpicke (2006), "Test-enhanced learning: taking memory tests improves
 * long-term retention", Psychological Science 17(3), 249-255. Percent of idea units recalled
 * from prose passages (free recall, no feedback). Experiment 1: restudy vs test, final test after
 * 5 min / 2 days / 1 week. Experiment 2: SSSS / SSST / STTT, final test after 5 min / 1 week,
 * plus students' 1-7 prediction of how well they would remember after a week.
 */
const DELAYS = [
  { label: "5 minutes", short: "5 min" },
  { label: "2 days", short: "2 days" },
  { label: "1 week", short: "1 week" },
] as const

const EXP1 = {
  restudy: [81, 54, 42],
  test: [75, 68, 56],
} as const

const EXP2 = [
  { code: "SSSS", meaning: "read 4 times", fiveMin: 83, week: 40, predicted: 4.8 },
  { code: "SSST", meaning: "read 3 times, then 1 recall test", fiveMin: 78, week: 56, predicted: 4.2 },
  { code: "STTT", meaning: "read once, then 3 recall tests", fiveMin: 71, week: 61, predicted: 4.0 },
] as const

export default function TestingEffectVisual() {
  const [delay, setDelay] = useState(0)
  const restudy = EXP1.restudy[delay]
  const test = EXP1.test[delay]
  const diff = test - restudy
  const winner = diff > 0 ? "recall testing" : "restudying"

  const [view, setView] = useState<"delay" | "prediction">("delay")
  const summary = `After ${DELAYS[delay].label}, ${winner} led by ${Math.abs(diff)} percentage points.`

  return (
    <ConceptLab
      title="Who remembers more?"
      action={
        <SegmentedChoice
          label="Experiment"
          value={view}
          onChange={setView}
          choices={[
            { id: "delay", label: "Test delay" },
            { id: "prediction", label: "Confidence" },
          ]}
        />
      }
      result={
        view === "delay" ? (
          <>
            <strong>{summary}</strong> Students recalled {test}% of the ideas after a practice test and {restudy}% after
            rereading.
          </>
        ) : (
          <>
            The students who read four times <strong>felt most confident</strong> but recalled the fewest ideas a week
            later.
          </>
        )
      }
      data={
        <ChartTable
          summary="Roediger & Karpicke (2006) · data"
          caption="Recall percentages from Roediger and Karpicke 2006, experiments 1 and 2"
          columns={["Condition", "5 minutes", "2 days", "1 week", "Predicted (1–7)"]}
          rows={[
            ["Exp 1 · read again", `${EXP1.restudy[0]}%`, `${EXP1.restudy[1]}%`, `${EXP1.restudy[2]}%`, "—"],
            ["Exp 1 · recall test", `${EXP1.test[0]}%`, `${EXP1.test[1]}%`, `${EXP1.test[2]}%`, "—"],
            ...EXP2.map((row) => [
              `Exp 2 · ${row.code} (${row.meaning})`,
              `${row.fiveMin}%`,
              "—",
              `${row.week}%`,
              row.predicted.toFixed(1),
            ]),
          ]}
        />
      }
    >
      {view === "delay" ? (
        <>
          <SegmentedChoice
            label="Time until final test"
            choices={DELAYS.map((d) => ({ id: d.short, label: d.label }))}
            value={DELAYS[delay].short}
            onChange={(id) => setDelay(DELAYS.findIndex((d) => d.short === id))}
          />
          <Legend
            items={[
              { label: "Reread", series: 2, kind: "line" },
              { label: "Practice test", series: 1, kind: "line" },
            ]}
          />
          <Chart
            label={`Percent of the passage recalled by final-test delay. ${summary}`}
            height={202}
            margin={{ top: 14, right: 68, bottom: 28, left: 42 }}
          >
            {({ width, height }) => {
              const sx = linear([0, 2], [24, width - 24])
              const sy = linear([30, 90], [height, 0])
              const toPoints = (values: readonly number[]) => values.map((v, i) => [sx(i), sy(v)] as const)
              return (
                <>
                  <YAxis scale={sy} ticks={[30, 50, 70, 90]} format={(v) => `${v}%`} grid gridWidth={width} />
                  <XAxis scale={sx} y={height} ticks={[0, 1, 2]} format={(i) => DELAYS[i].short} />
                  <rect x={sx(delay) - 21} width={42} height={height} rx={6} fill="var(--lab-tint)" />
                  <line
                    className="viz-stroke-ink"
                    x1={sx(delay)}
                    x2={sx(delay)}
                    y1={0}
                    y2={height}
                    strokeOpacity={0.35}
                    strokeWidth={1}
                  />
                  <path className="viz-line viz-stroke-2" d={linePath(toPoints(EXP1.restudy))} />
                  <path className="viz-line viz-stroke-1" d={linePath(toPoints(EXP1.test))} />
                  {EXP1.restudy.map((v, i) => (
                    <circle key={`r${i}`} className="viz-dot viz-fill-2" cx={sx(i)} cy={sy(v)} r={i === delay ? 6 : 4.5} />
                  ))}
                  {EXP1.test.map((v, i) => (
                    <circle key={`t${i}`} className="viz-dot viz-fill-1" cx={sx(i)} cy={sy(v)} r={i === delay ? 6 : 4.5} />
                  ))}
                  <text className="viz-text-strong" x={sx(2) + 5} y={sy(EXP1.test[2]) + 4}>
                    Test {EXP1.test[2]}%
                  </text>
                  <text className="viz-text-strong" x={sx(2) + 5} y={sy(EXP1.restudy[2]) + 4}>
                    Reread {EXP1.restudy[2]}%
                  </text>
                </>
              )
            }}
          </Chart>
        </>
      ) : (
        <>
          <p>
            Students rated their chances of remembering the passage on a scale of 1 to 7. Compare their ratings with recall
            a week later.
          </p>
          <div className="lab-pair">
            {(["predicted", "week"] as const).map((key) => (
              <div key={key}>
                <strong>{key === "predicted" ? "Expected recall (1–7)" : "Ideas recalled (%)"}</strong>
                <BarRows
                  max={key === "predicted" ? 7 : 100}
                  label={key === "predicted" ? "Confidence" : "Recall"}
                  rows={EXP2.map((row, i) => ({
                    label: ["Read 4×", "Read 3×, test 1×", "Read 1×, test 3×"][i],
                    value: row[key],
                    display: key === "week" ? `${row.week}%` : row.predicted.toFixed(1),
                    series: i === 0 ? 2 : 1,
                  }))}
                />
              </div>
            ))}
          </div>
        </>
      )}
    </ConceptLab>
  )
}
