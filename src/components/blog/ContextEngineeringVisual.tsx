"use client"

import { useState } from "react"
import { CheckCircle2, Circle, LockKeyhole } from "lucide-react"
import { ConceptLab } from "./visuals/ConceptLab"
import { SegmentedChoice } from "./visuals/VisualPrimitives"

const tasks = [
  {
    id: "bug",
    label: "Debug",
    prompt: "Fix the failing parser test.",
    needs: ["Repository rules", "Test output", "Debugging guide"],
  },
  {
    id: "research",
    label: "Research",
    prompt: "Check the claim against the original paper.",
    needs: ["Search guide", "Citation rules", "Source notes"],
  },
  {
    id: "data",
    label: "Plot data",
    prompt: "Plot the measurements in this CSV.",
    needs: ["File schema", "CSV reader", "Plotting guide"],
  },
] as const
const sources = tasks.flatMap((task) => task.needs)
type Task = (typeof tasks)[number]

export default function ContextEngineeringVisual() {
  const [task, setTask] = useState<Task>(tasks[0])
  const [all, setAll] = useState(false)
  const needed = new Set<string>(task.needs)
  const extra = sources.length - needed.size

  return (
    <ConceptLab
      title="What goes into the prompt?"
      action={
        <SegmentedChoice
          label="Task"
          choices={tasks}
          value={task.id}
          onChange={(id) => setTask(tasks.find((t) => t.id === id)!)}
        />
      }
      result={
        all ? (
          <>
            The agent loads <strong>all {sources.length} sources</strong>. Only {needed.size} help with this request. Try
            changing the task.
          </>
        ) : (
          <>
            The agent loads{" "}
            <strong>
              {needed.size} of {sources.length} sources
            </strong>
            . The other {extra} stay available if the task changes. Each block represents a source, regardless of length.
          </>
        )
      }
    >
      <div className="lab-toolbar">
        <p className="lab-quote">“{task.prompt}”</p>
        <SegmentedChoice
          label="Loading strategy"
          choices={[
            { id: "some", label: "Only relevant" },
            { id: "all", label: "Load all" },
          ]}
          value={all ? "all" : "some"}
          onChange={(id) => setAll(id === "all")}
        />
      </div>
      <div className="flex gap-1" aria-hidden="true">
        {sources.map((source) => (
          <span
            key={source}
            className="flex-1 h-6 rounded-sm transition-colors"
            style={{
              background: needed.has(source) ? "var(--lab-accent)" : all ? "var(--lab-intervention)" : "var(--lab-tint)",
            }}
          />
        ))}
      </div>
      <ul className="grid grid-cols-2 sm:grid-cols-3 gap-y-2 text-sm">
        {sources.map((source) => {
          const active = needed.has(source)
          const Icon = all || active ? CheckCircle2 : Circle
          return (
            <li
              key={source}
              className="flex items-center gap-2"
              style={{ color: active ? "var(--lab-accent)" : all ? "var(--lab-intervention)" : "var(--lab-muted)" }}
            >
              <Icon size={16} className="shrink-0" aria-hidden="true" />
              <span>
                <span className="sr-only">{active ? "Relevant, loaded" : all ? "Unrelated, loaded" : "Unloaded"} </span>
                {source}
              </span>
            </li>
          )
        })}
      </ul>
      <p className="flex items-center gap-2 text-sm">
        <LockKeyhole size={16} />
        Core rules apply to every task.
      </p>
    </ConceptLab>
  )
}
