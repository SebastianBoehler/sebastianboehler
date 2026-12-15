"use client"

import { useState } from "react"
import { ConceptLab } from "./visuals/ConceptLab"
import { SegmentedChoice } from "./visuals/VisualPrimitives"

const moves = [
  { id: "read", label: "Read again", detail: "Follow the proof with the solution open. Which steps look familiar?" },
  { id: "recall", label: "Try from memory", detail: "Cover the proof. Write down each step until you get stuck." },
] as const
const checks = [
  { id: "none", label: "Skip", detail: "Move on. A mistake can survive until the next attempt." },
  {
    id: "answer",
    label: "Check result",
    detail: "Compare the conclusions. Two proofs can agree even if one skips a step.",
  },
  { id: "explain", label: "Explain", detail: "Find the first step you can’t justify. Which assumption makes it work?" },
] as const
const delays = [
  { id: "same", label: "Today", detail: "Try again now. The last line may still be fresh in your mind." },
  { id: "days", label: "In 2 days", detail: "Try again in two days. Can you reconstruct the difficult step?" },
  { id: "week", label: "In a week", detail: "Write the proof next week, starting with a blank page." },
] as const

function StudyChoice({
  label,
  choices,
  onChange,
  index,
}: {
  label: string
  choices: readonly { id: string; label: string; detail: string }[]
  index: number
  onChange: (index: number) => void
}) {
  return (
    <li className="grid items-center gap-x-6 gap-y-2 sm:grid-cols-[19rem_1fr]">
      <SegmentedChoice
        label={label}
        choices={choices}
        value={choices[index].id}
        onChange={(id) => onChange(choices.findIndex((item) => item.id === id))}
      />
      <p>{choices[index].detail}</p>
    </li>
  )
}

export default function LearningFeedbackVisual() {
  const [move, setMove] = useState(1)
  const [check, setCheck] = useState(2)
  const [delay, setDelay] = useState(1)
  const advice =
    move === 0
      ? "Before checking, close the book. Otherwise you only find out what you can recall on your return."
      : check === 0
        ? "Check the proof before you repeat it. You could be practising an error."
        : check === 1
          ? "Try justifying each line. A correct conclusion can hide a faulty argument."
          : delay === 0
            ? "Add a later attempt to see what you remember once the solution is less familiar."
            : "If the proof comes back easily, try a longer gap. If you can’t get started, shorten it."

  return (
    <ConceptLab title="How would you practise a proof?" result={advice}>
      <ol className="grid gap-5">
        <StudyChoice label="First pass" choices={moves} index={move} onChange={setMove} />
        <StudyChoice label="Feedback" choices={checks} index={check} onChange={setCheck} />
        <StudyChoice label="Next attempt" choices={delays} index={delay} onChange={setDelay} />
      </ol>
    </ConceptLab>
  )
}
