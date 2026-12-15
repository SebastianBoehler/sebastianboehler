"use client"

import { useState } from "react"
import { ConceptLab } from "./visuals/ConceptLab"
import { SegmentedChoice } from "./visuals/VisualPrimitives"
import { BarRows } from "./visuals/chart/BarRows"

const comparisons = [
  {
    id: "patch",
    label: "Ablation",
    question: "How much accuracy do the models lose when we replace the activations of another task’s top units?",
    values: [25.9, 2.5],
    labels: ["Same domain", "Different domain"],
    max: 30,
    unit: " pts",
    result:
      "The drop is about ten times larger within a domain. The effect for social reasoning alone wasn’t statistically significant.",
  },
  {
    id: "share",
    label: "Overlap",
    question: "What share of the top units from either task appears in both sets?",
    values: [12.9, 3],
    labels: ["Same domain", "Different domain"],
    max: 15,
    unit: "%",
    result:
      "Tasks in the same domain share about four times as many of their top units by this measure. Even then, most units differ.",
  },
  {
    id: "cluster",
    label: "Controls",
    question:
      "How closely do task clusters match the four domains? A score of 1 means perfect agreement after adjusting for chance.",
    values: [0.78, 0.39, 0.36, 0.12, 0.04],
    labels: ["Unit overlap", "SBERT", "GloVe", "TF-IDF", "Qwen input"],
    max: 1,
    unit: "",
    result: "Unit overlap recovers the domains better than any of the four ways of grouping tasks by their wording.",
  },
]

export default function ModularityBridgeVisual() {
  const [view, setView] = useState(comparisons[0])
  return (
    <ConceptLab
      title="Do related tasks use the same units?"
      action={
        <SegmentedChoice
          label="Measurement"
          choices={comparisons}
          value={view.id}
          onChange={(id) => setView(comparisons.find((v) => v.id === id)!)}
        />
      }
      result={
        <>
          {view.result} <span className="text-[var(--lab-muted)]">Han et al. (2026), six dense language models.</span>
        </>
      }
    >
      <p>{view.question}</p>
      <BarRows
        label={view.question}
        max={view.max}
        labelWidth="9rem"
        rows={view.values.map((value, i) => ({
          label: view.labels[i],
          value,
          display: value.toFixed(view.unit ? 1 : 2) + view.unit,
          series: i ? "ink" : 1,
        }))}
      />
    </ConceptLab>
  )
}
