export type PromptFrameId = "beginner" | "formal" | "metaphor"

interface PromptFrame {
  id: PromptFrameId
  label: string
  modifier: string
  endpoint: string
  opening: string
  runFamily: string
}

export const latentSteps = [
  { id: "0", label: "Map" },
  { id: "1", label: "State" },
  { id: "2", label: "Options" },
  { id: "3", label: "Runs" },
] as const

export const promptFrames: readonly PromptFrame[] = [
  {
    id: "beginner",
    label: "Beginner",
    modifier: "to a beginner",
    endpoint: "plain language",
    opening: "Imagine a map…",
    runFamily: "a map, a room or a neighborhood",
  },
  {
    id: "formal",
    label: "Formal",
    modifier: "geometrically",
    endpoint: "a mathematical explanation",
    opening: "Let z be…",
    runFamily: "vectors, distances or projections",
  },
  {
    id: "metaphor",
    label: "Metaphor",
    modifier: "as a metaphor",
    endpoint: "a visual analogy",
    opening: "Picture a landscape…",
    runFamily: "a landscape, a library or a constellation",
  },
]
