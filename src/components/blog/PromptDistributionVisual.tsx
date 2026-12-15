"use client"

import { useState } from "react"
import { ConceptLab } from "./visuals/ConceptLab"
import { SegmentedChoice } from "./visuals/VisualPrimitives"
import { BarRows } from "./visuals/chart/BarRows"
import { ChartTable } from "./visuals/chart/Chart"
import { Slider } from "./visuals/chart/Slider"
import { measuredPrompts, showToken } from "./data/measuredLogits"
import { mulberry32, sampleIndex } from "@/lib/viz/rng"
import { effectiveChoices, fullEntropyBits, topProbabilities } from "@/lib/viz/tailSoftmax"

const wording = [
  { id: "drive", label: "drove … in" },
  { id: "ride", label: "rode … on" },
] as const
const views = [
  { id: "scores", label: "Scores" },
  { id: "odds", label: "Probabilities" },
  { id: "draw", label: "Sample" },
] as const
const pct = (v: number) => (v > 0 && v < 0.001 ? "<0.1%" : (v * 100).toFixed(1) + "%")

export default function PromptDistributionVisual() {
  const [prompt, setPrompt] = useState<keyof typeof measuredPrompts>("drive")
  const [view, setView] = useState<(typeof views)[number]["id"]>("odds")
  const [temp, setTemp] = useState(1)
  const [seed, setSeed] = useState(1)
  const { table } = measuredPrompts[prompt]
  const probs = topProbabilities(table, temp)
  const random = mulberry32(seed * 7919)
  const mass = [...probs, Math.max(0, 1 - probs.reduce((a, b) => a + b, 0))]
  const draws = Array.from({ length: 24 }, () => sampleIndex(random, mass))
  const leader = showToken(table.top[0].token)
  const scores = view === "scores"
  const rows = table.top.slice(0, 5).map(({ token, logit }, i) => ({
    label: token.trim() ? showToken(token) : "Space",
    value: scores ? logit : probs[i],
    display: scores ? logit.toFixed(2) : pct(probs[i]),
  }))
  const rest = Math.max(0, 1 - probs.slice(0, 5).reduce((a, b) => a + b, 0))
  return (
    <ConceptLab
      title="What comes after “my”?"
      action={<SegmentedChoice label="Prompt" value={prompt} choices={wording} onChange={setPrompt} />}
      controls={
        <>
          {scores ? (
            <p>These are raw scores from Qwen2.5-0.5B-Instruct. A higher score gives a token a better chance.</p>
          ) : (
            <Slider
              label="Temperature"
              min={0}
              max={2}
              step={0.05}
              value={temp}
              onChange={setTemp}
              format={(v) => v.toFixed(2)}
            />
          )}
          {view === "draw" && (
            <button type="button" className="lab-button" onClick={() => setSeed((s) => s + 1)}>
              Draw 24 more
            </button>
          )}
          {!scores && (
            <p className="text-xs">
              Entropy {fullEntropyBits(table, temp).toFixed(2)} bits · {effectiveChoices(table, temp).toFixed(1)} effective
              choices
            </p>
          )}
        </>
      }
      data={
        <ChartTable
          summary="See 64 tokens, scores and probabilities"
          caption="Top 64 tokens"
          columns={["Next token", "Score", "Probability at T = " + temp.toFixed(2)]}
          rows={table.top.map(({ token, logit }, i) => [showToken(token), logit.toFixed(3), pct(probs[i])])}
        />
      }
      result={
        scores ? (
          <>
            “{leader}” leads by <strong>{(table.top[0].logit - table.top[1].logit).toFixed(2)} logits</strong>. Switch to
            probabilities to see what that gap means.
          </>
        ) : view === "draw" ? (
          <>
            “{leader}” came up <strong>{draws.filter((i) => i === 0).length} times in 24 draws</strong>. “Other” groups
            tokens outside the top 64.
          </>
        ) : (
          <>
            <strong>
              “{leader}” has a {pct(probs[0])} chance.
            </strong>{" "}
            {temp === 0
              ? "At zero, we always take the highest score."
              : "Lower the temperature to concentrate probability on the highest scores."}
          </>
        )
      }
    >
      <p className="lab-quote">
        I <b>{prompt === "drive" ? "drove" : "rode"}</b> to work <b>{prompt === "drive" ? "in" : "on"}</b> my …
      </p>
      <SegmentedChoice label="Display" choices={views} value={view} onChange={setView} />
      {view === "draw" ? (
        <ol className="grid grid-cols-4 gap-1 text-xs">
          {draws.map((index, i) => (
            <li
              key={i}
              className={`rounded p-1 text-center ${index === 0 ? "bg-[var(--lab-accent)] text-[var(--lab-paper)]" : "bg-[var(--lab-tint)]"}`}
            >
              {index === table.top.length ? "Other" : showToken(table.top[index].token)}
            </li>
          ))}
        </ol>
      ) : (
        <BarRows
          label={scores ? "Logits" : "Next token probabilities"}
          max={scores ? 18 : 1}
          rows={scores ? rows : [...rows, { label: "All others", value: rest, display: pct(rest), series: "ink" }]}
        />
      )}
    </ConceptLab>
  )
}
