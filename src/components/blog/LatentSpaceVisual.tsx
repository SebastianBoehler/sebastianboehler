"use client"

import { useState } from "react"
import LatentLandscapePlot from "./LatentLandscapePlot"
import { ConceptLab } from "./visuals/ConceptLab"
import { SegmentedChoice } from "./visuals/VisualPrimitives"
import { promptFrames, latentSteps } from "./latentSpaceData"
import type { LandscapeStage } from "./latentLandscapeModel"

export default function LatentSpaceVisual() {
  const [frame, setFrame] = useState(promptFrames[0])
  const [stage, setStage] = useState<LandscapeStage>(1)
  const notes = [
    "The landscape represents the trained model. Change the wording and the landscape stays put.",
    `This wording points to ${frame.endpoint}. Choose another prompt to see the path change.`,
    `One possible opening is “${frame.opening}” The other dots show alternatives.`,
    `Each dot is one possible answer. Different runs might use ${frame.runFamily}.`,
  ]
  return (
    <ConceptLab
      title="Where does the prompt lead?"
      action={
        <SegmentedChoice
          label="Wording"
          choices={promptFrames}
          value={frame.id}
          onChange={(id) => setFrame(promptFrames.find((f) => f.id === id)!)}
        />
      }
      result={
        <>
          {notes[stage]} <span className="text-[var(--lab-muted)]">The coordinates are illustrative.</span>
        </>
      }
    >
      <div className="lab-toolbar">
        <p className="lab-quote">
          Explain latent space <b>{frame.modifier}</b>.
        </p>
        <SegmentedChoice
          label="Show on map"
          choices={latentSteps}
          value={String(stage)}
          onChange={(id) => setStage(Number(id) as LandscapeStage)}
        />
      </div>
      <LatentLandscapePlot frameId={frame.id} stage={stage} />
    </ConceptLab>
  )
}
