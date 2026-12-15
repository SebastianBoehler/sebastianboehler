import type { ReactNode } from "react"

interface ConceptLabProps {
  title: string
  action?: ReactNode
  children: ReactNode
  controls?: ReactNode
  result: ReactNode
  data?: ReactNode
}

export function ConceptLab({ title, action, children, controls, result, data }: ConceptLabProps) {
  return (
    <figure className="concept-lab" aria-label={title}>
      <header className="lab-header">
        <h2 className="lab-title">{title}</h2>
        {data}
        {action}
      </header>
      <div className={controls ? "lab-workbench" : undefined}>
        <div className="lab-canvas">{children}</div>
        {controls && <div className="lab-controls">{controls}</div>}
      </div>
      <figcaption className="lab-result" aria-live="polite" aria-atomic="true">
        {result}
      </figcaption>
    </figure>
  )
}
