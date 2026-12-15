"use client"

import { useState } from "react"
import { Check, X, Minus } from "lucide-react"
import { ConceptLab } from "./visuals/ConceptLab"
import { SegmentedChoice } from "./visuals/VisualPrimitives"

const steps = [
  ["Change", "Try a different learning rate schedule."],
  ["Run", "The validation score improves."],
  ["Replay", "A reviewer reproduces the gain.", "The settings are missing. The reviewer can’t repeat the gain."],
  ["Review", "The reviewer checks the run against the rules.", "The claim fails review."],
  ["Reuse", "Others can start from the new schedule.", "The last verified run remains the starting point."],
]

export default function AutoresearchLoopVisual() {
  const [mode, setMode] = useState<"score" | "full">("score")
  const full = mode === "full"
  return (
    <ConceptLab
      title="Can someone else repeat the run?"
      action={
        <SegmentedChoice
          label="Evidence submitted"
          value={mode}
          onChange={setMode}
          choices={[
            { id: "score", label: "Score only" },
            { id: "full", label: "Code and settings" },
          ]}
        />
      }
      result={
        full
          ? "In this example the score stays the same. What changes is that the next person can check the result and build on it."
          : "Try including the code and settings. A better score alone leaves the reviewer guessing how you got it."
      }
    >
      <ol>
        {steps.map(([label, pass, fail], index) => {
          const blocked = !full && !!fail
          const Icon = blocked ? (index === 2 ? X : Minus) : Check
          return (
            <li className="lab-row" key={label} data-muted={blocked || undefined}>
              <Icon size={18} aria-hidden="true" />
              <b className="w-16 shrink-0">{label}</b>
              <span className="flex-1">{blocked ? fail : pass}</span>
            </li>
          )
        })}
      </ol>
    </ConceptLab>
  )
}
