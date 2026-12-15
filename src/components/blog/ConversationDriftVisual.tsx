"use client"

import { useState } from "react"
import { ConceptLab } from "./visuals/ConceptLab"

const turns = [
  [
    "Explain latent space intuitively.",
    "Imagine a map where similar objects tend to sit near each other.",
    "The request sets the topic and invites an analogy.",
  ],
  [
    "Make that precise.",
    "An encoder f maps an input x to a vector z = f(x). We can compare two vectors by their distance.",
    "“That” refers to the map. The new request changes how precisely the example is described.",
  ],
  [
    "Show me the code.",
    "z = encoder(x)",
    "The code keeps the notation from the previous answer. Read this request alone and it’s unclear what to implement.",
  ],
  [
    "Where does the analogy break?",
    "On a street map, distance has a physical unit. Here its meaning depends on how we trained the encoder.",
    "The last turn refers all the way back to the first answer, even though the conversation moved on to code.",
  ],
]

export default function ConversationDriftVisual() {
  const [turn, setTurn] = useState(1)
  return (
    <ConceptLab title="What does “that” refer to?" result={turns[turn][2]}>
      <div className="lab-pair">
        <div className="lab-choices" role="group" aria-label="Follow the conversation up to this request">
          {turns.map(([question], i) => (
            <button key={question} type="button" aria-pressed={i === turn} onClick={() => setTurn(i)}>
              {question}
            </button>
          ))}
        </div>
        <p className="lab-quote" aria-live="polite">
          “{turns[turn][1]}”
        </p>
      </div>
    </ConceptLab>
  )
}
