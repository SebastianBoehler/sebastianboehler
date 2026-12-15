"use client"

import { useMemo, useRef, useState, type KeyboardEvent, type PointerEvent } from "react"
import { ConceptLab } from "@/components/blog/visuals/ConceptLab"
import { Slider } from "./visuals/chart/Slider"
import { Chart, ChartTable, Legend, XAxis, YAxis } from "@/components/blog/visuals/chart/Chart"
import { parameterGolfRecords, type GolfRecord } from "@/components/blog/data/parameterGolfRecords"
import { linear, stepPath, formatNumber } from "@/lib/viz/scale"

const AIDEN_HANDLE = "dexhunter"
const BASELINE_AUTHOR = "Baseline"
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May"]

function dayNumber(iso: string) {
  const [y, m, d] = iso.split("-").map(Number)
  return Date.UTC(y, m - 1, d) / 86_400_000
}

function formatDay(day: number) {
  const date = new Date(day * 86_400_000)
  return `${MONTHS[date.getUTCMonth()]} ${date.getUTCDate()}`
}

interface Point extends GolfRecord {
  day: number
  best: number
  aiden: boolean
  frontier: boolean
}

function buildPoints(): Point[] {
  let best = Infinity
  return parameterGolfRecords.map((record) => {
    const frontier = record.bpb < best
    best = Math.min(best, record.bpb)
    return {
      ...record,
      day: dayNumber(record.date),
      best,
      aiden: record.author === AIDEN_HANDLE,
      frontier,
    }
  })
}

export default function ParameterGolfFrontierVisual() {
  const points = useMemo(buildPoints, [])
  const [selected, setSelected] = useState(points.length - 1)
  const plotRef = useRef<SVGRectElement>(null)

  const first = points[0]
  const last = points[points.length - 1]
  const records = points.filter((p) => p.author !== BASELINE_AUTHOR)
  const aidenCount = records.filter((p) => p.aiden).length
  const authors = new Set(records.map((p) => p.author)).size
  const active = points[selected]
  const rows = points.map((p, index) => [
    p.date,
    p.author,
    p.name,
    p.bpb.toFixed(4),
    index === 0 ? "—" : `${(p.bpb - points[index - 1].best).toFixed(4)}`,
  ])

  const label = `Parameter Golf main-track records from ${formatDay(first.day)} to ${formatDay(last.day)}: the best score improved from ${first.bpb} to ${last.bpb} bits per byte across ${records.length} records by ${authors} contributors; ${aidenCount} are from the account Weco identifies as Aiden.`

  const onKey = (event: KeyboardEvent) => {
    if (event.key === "ArrowRight") {
      event.preventDefault()
      setSelected((i) => Math.min(points.length - 1, i + 1))
    } else if (event.key === "ArrowLeft") {
      event.preventDefault()
      setSelected((i) => Math.max(0, i - 1))
    }
  }

  return (
    <ConceptLab
      title="Who improved the score?"
      result={
        <>
          <strong>
            {aidenCount} of {records.length} entries
          </strong>{" "}
          came from {AIDEN_HANDLE}, the account Weco identifies as Aiden. The line tracks the best score so far. Lower is
          better.
        </>
      }
      data={
        <ChartTable
          caption="All accepted main-track records in date order with score and change from the previous best"
          columns={["Date", "Contributor", "Technique", "val_bpb", "Δ vs previous best"]}
          rows={rows}
        />
      }
    >
      <Legend
        items={[
          { label: "Best score so far", series: "ink", kind: "line" },
          { label: `${AIDEN_HANDLE}`, series: 1, kind: "dot" },
          { label: "Other entries", series: "muted", kind: "dot" },
        ]}
      />

      <Chart label={label} height={215} margin={{ top: 14, right: 22, bottom: 40, left: 56 }}>
        {({ width, height }) => {
          const sx = linear([first.day - 1, last.day + 1], [0, width])
          // flipped: lower bpb is better, so better is up
          const sy = linear([1.235, 1.05], [height, 0])
          const stepPoints = points.map((p) => [sx(p.day), sy(p.best)] as const)
          const tickDays: number[] = []
          for (let d = dayNumber("2026-03-20"); d <= last.day + 1; d += width < 520 ? 14 : 7) tickDays.push(d)

          const onMove = (event: PointerEvent<SVGRectElement>) => {
            const rect = plotRef.current?.getBoundingClientRect()
            if (!rect) return
            const px = event.clientX - rect.left
            const py = event.clientY - rect.top
            let nearest = 0
            let bestDistance = Infinity
            points.forEach((p, i) => {
              const distance = Math.hypot(sx(p.day) - px, (sy(p.bpb) - py) * 0.6)
              if (distance < bestDistance) {
                bestDistance = distance
                nearest = i
              }
            })
            setSelected(nearest)
          }

          return (
            <>
              <YAxis
                scale={sy}
                ticks={[1.2, 1.16, 1.12, 1.08]}
                format={(v) => v.toFixed(2)}
                label="Bits per byte"
                grid
                gridWidth={width}
              />
              <XAxis scale={sx} y={height} ticks={tickDays} format={formatDay} />
              <path className="viz-line viz-stroke-ink" d={stepPath(stepPoints)} />
              {points.map((p, i) => (
                <circle
                  key={`${p.date}-${p.name}`}
                  className={`viz-dot ${p.aiden ? "viz-fill-1" : "viz-fill-muted"}`}
                  cx={sx(p.day)}
                  cy={sy(p.bpb)}
                  r={p.aiden ? 5.5 : 4}
                  fillOpacity={p.frontier ? 1 : 0.35}
                  stroke={i === selected ? "var(--viz-ink)" : undefined}
                  strokeWidth={i === selected ? 2 : undefined}
                />
              ))}
              <circle
                cx={sx(active.day)}
                cy={sy(active.bpb)}
                r={9}
                fill="none"
                stroke="var(--lab-accent)"
                strokeWidth={2}
              />
              <rect
                ref={plotRef}
                x={0}
                y={0}
                width={width}
                height={height}
                fill="transparent"
                tabIndex={0}
                role="group"
                aria-label="Records plot. Use left and right arrow keys to step through records."
                onPointerDown={onMove}
                onPointerMove={onMove}
                onKeyDown={onKey}
                style={{ cursor: "crosshair", outlineOffset: -2 }}
              />
            </>
          )
        }}
      </Chart>

      <Slider
        label="Entry by date"
        min={0}
        max={points.length - 1}
        value={selected}
        onChange={setSelected}
        format={(i) => `${formatDay(points[i].day)} · ${points[i].bpb.toFixed(4)} bpb`}
      />
      <p aria-live="polite">
        <strong>{active.author}</strong> ·{" "}
        <a href={active.url} target="_blank" rel="noreferrer">
          {active.name}
        </a>
        {selected > 0 &&
          (active.frontier
            ? ` improved the best by ${formatNumber(points[selected - 1].best - active.bpb, 4)} bits per byte.`
            : " didn’t beat the previous best.")}
        {active.afterDeadline && " Accepted during the grace period."}
      </p>
    </ConceptLab>
  )
}
