"use client"

import { useState } from "react"
import { ConceptLab } from "./visuals/ConceptLab"
import { Picker } from "./visuals/VisualPrimitives"

const inputs = [
  { id: "table", label: "Table" },
  { id: "features", label: "Sequence features" },
  { id: "raw", label: "Text, audio, images" },
] as const
const signals = [
  { id: "add", label: "Additive effects" },
  { id: "split", label: "Thresholds" },
  { id: "unknown", label: "Unknown" },
] as const
const goals = [
  { id: "audit", label: "Easy to audit" },
  { id: "baseline", label: "Prediction" },
  { id: "learn", label: "Learn features" },
] as const

const families = ["Linear model", "Small tree", "Random forest", "Boosting", "Neural network"]

function shortlist(input: string, signal: string, goal: string) {
  if (input === "raw" && goal === "audit")
    return {
      first: [0, 1],
      reason:
        "Extract features you can explain first. A small model on those features is easier to inspect than a network trained on raw data.",
    }
  if (input === "raw" || goal === "learn")
    return {
      first: [4],
      reason: "A neural network can learn features from the input. Compare it with a simpler model on fixed features.",
    }
  if (goal === "audit")
    return {
      first: signal === "split" ? [1] : [0],
      reason:
        signal === "split"
          ? "A shallow tree exposes the thresholds in each decision."
          : "Start with coefficients you can inspect. Check whether the residuals still have structure.",
    }
  if (signal === "split")
    return {
      first: [2, 3],
      reason:
        "Tree ensembles can learn thresholds and interactions. Compare them against a linear baseline on the same split.",
    }
  if (signal === "add")
    return {
      first: [0],
      reason: "Try a linear model first. If the effects are curved, add transformations or compare with trees.",
    }
  return {
    first: [0, 2, 3],
    reason: "Try both a line and tree ensembles. Let held-out error tell you whether the extra flexibility helps.",
  }
}

export default function ModelSelectionMapVisual() {
  const [input, setInput] = useState<(typeof inputs)[number]["id"]>("table")
  const [signal, setSignal] = useState<(typeof signals)[number]["id"]>("split")
  const [goal, setGoal] = useState<(typeof goals)[number]["id"]>("baseline")
  const { first, reason } = shortlist(input, signal, goal)
  return (
    <ConceptLab
      title="Which model would you try first?"
      result={
        <>
          {reason} {input === "features" && "For forecasting, split by time."}
        </>
      }
    >
      <div className="lab-pair">
        <div className="grid gap-3">
          <Picker label="Input" choices={inputs} value={input} onChange={setInput} />
          <Picker label="Pattern" choices={signals} value={signal} onChange={setSignal} />
          <Picker label="Priority" choices={goals} value={goal} onChange={setGoal} />
        </div>
        <ul>
          {families.map((name, i) => (
            <li key={name} className="lab-row">
              {name}
              {first.includes(i) ? <b>Try first</b> : <span className="text-[var(--lab-muted)]">Later</span>}
            </li>
          ))}
        </ul>
      </div>
    </ConceptLab>
  )
}
