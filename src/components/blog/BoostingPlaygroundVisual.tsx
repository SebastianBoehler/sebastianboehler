"use client"

import { useMemo, useState } from "react"
import { ConceptLab } from "@/components/blog/visuals/ConceptLab"
import { SegmentedChoice } from "@/components/blog/visuals/VisualPrimitives"
import { ChartTable, Legend } from "@/components/blog/visuals/chart/Chart"
import { Slider } from "@/components/blog/visuals/chart/Slider"
import {
  GRID,
  LAMBDA_MAX,
  MAX_ROUNDS,
  MAX_TREES,
  N_TRAIN,
  N_VALID,
  PLOT_RANGE,
  countLeaves,
  fitForest,
  fitOls,
  fitRegressionTree,
  makeDataset,
  predictForest,
  predictOls,
  predictTree,
  rangeRmse,
  rmse,
  runBoosting,
  targets,
  trueFunction,
} from "@/lib/viz/boosting"
import { formatNumber } from "@/lib/viz/scale"

import { FitChart, ErrorChart } from "./visuals/RegressionCharts"
type ModelId = "linear" | "tree" | "forest" | "boosting"

const MODELS = [
  { id: "linear", label: "Linear" },
  { id: "tree", label: "Tree" },
  { id: "forest", label: "Forest" },
  { id: "boosting", label: "Boosting" },
] as const

const MODEL_NAMES: Record<ModelId, string> = {
  linear: "linear model (least squares)",
  tree: "single regression tree",
  forest: "random forest",
  boosting: "gradient boosting",
}

const SEEDS = [11, 42, 7, 21, 99, 5] as const
const fix = (v: number, d = 2) => v.toFixed(d)
export default function BoostingPlaygroundVisual() {
  const [plot, setPlot] = useState<"fit" | "errors">("fit")
  const [model, setModel] = useState<ModelId>("boosting")
  const [sigma, setSigma] = useState(0.35)
  const [sampleIndex, setSampleIndex] = useState(0)
  const [treeDepth, setTreeDepth] = useState(4)
  const [forestSize, setForestSize] = useState(30)
  const [rounds, setRounds] = useState(30)
  const [eta, setEta] = useState(0.2)
  const [boostDepth, setBoostDepth] = useState(3)
  const [lambda, setLambda] = useState(0)

  const seed = SEEDS[sampleIndex % SEEDS.length]
  const train = useMemo(() => makeDataset(seed, N_TRAIN), [seed])
  const valid = useMemo(() => makeDataset(seed + 1000, N_VALID), [seed])
  const y = useMemo(() => targets(train, sigma), [train, sigma])
  const vy = useMemo(() => targets(valid, sigma), [valid, sigma])

  const linearFit = useMemo(() => fitOls(train.x, y), [train, y])
  const treeFit = useMemo(
    () => (model === "tree" ? fitRegressionTree(train.x, y, { maxDepth: treeDepth }) : null),
    [model, train, y, treeDepth],
  )
  const forestFit = useMemo(
    () => (model === "forest" ? fitForest(train.x, y, { trees: MAX_TREES, maxDepth: treeDepth, seed: seed + 5000 }) : null),
    [model, train, y, treeDepth, seed],
  )
  const boostRun = useMemo(
    () =>
      model === "boosting"
        ? runBoosting({ x: train.x, y }, { x: valid.x, y: vy }, { rounds: MAX_ROUNDS, eta, maxDepth: boostDepth, lambda })
        : null,
    [model, train, valid, y, vy, eta, boostDepth, lambda],
  )

  const view = useMemo(() => {
    const evalAt = (f: (x: number) => number) => ({
      train: train.x.map(f),
      valid: valid.x.map(f),
      grid: GRID.map(f),
    })
    if (model === "linear") return { ...evalAt((x) => predictOls(linearFit, x)), prev: null as ArrayLike<number> | null }
    if (model === "tree" && treeFit) return { ...evalAt((x) => predictTree(treeFit, x)), prev: null }
    if (model === "forest" && forestFit) return { ...evalAt((x) => predictForest(forestFit, x, forestSize)), prev: null }
    if (boostRun) {
      const m = Math.min(rounds, MAX_ROUNDS)
      return {
        train: boostRun.train[m],
        valid: boostRun.valid[m],
        grid: boostRun.grid[m],
        prev: m > 0 ? boostRun.grid[m - 1] : null,
      }
    }
    throw new Error("Missing fit for the selected model")
  }, [model, linearFit, treeFit, forestFit, boostRun, forestSize, rounds, train, valid])

  const trainRmse = rmse(view.train, y)
  const validRmse = rmse(view.valid, vy)
  const zone = rangeRmse(view.grid, GRID)

  const leafCount = treeFit ? countLeaves(treeFit) : 0
  const bestRound = boostRun?.bestRound ?? 0
  const bestValid = boostRun ? boostRun.validRmse[bestRound] : 0
  const m = Math.min(rounds, MAX_ROUNDS)

  const tableRows = useMemo(() => {
    const rows: (string | number)[][] = []
    for (let i = 0; i < GRID.length; i += 20) {
      rows.push([formatNumber(GRID[i], 1), fix(trueFunction(GRID[i])), fix(view.grid[i])])
    }
    return rows
  }, [view])

  const chartLabel =
    `Scatter plot of ${N_TRAIN} training points and ${N_VALID} validation points over x from ${PLOT_RANGE[0]} to ${PLOT_RANGE[1]}, ` +
    `with the ${MODEL_NAMES[model]} prediction and the dashed true function. ` +
    `Error against the true function is ${fix(zone.inside)} inside the training range 0 to 10 and ${fix(zone.outside)} outside it.`

  const errors = boostRun && plot === "errors"
  return (
    <ConceptLab
      title="Which fit holds up?"
      action={<SegmentedChoice label="Model" choices={MODELS} value={model} onChange={setModel} />}
      controls={
        <>
          <Slider label="Noise" value={sigma} min={0} max={1.2} step={0.05} onChange={setSigma} format={(v) => fix(v)} />
          {model === "tree" || model === "forest" ? (
            <Slider label="Depth" value={treeDepth} min={1} max={6} onChange={setTreeDepth} />
          ) : null}
          {model === "forest" ? (
            <Slider label="Trees" value={forestSize} min={1} max={MAX_TREES} onChange={setForestSize} />
          ) : null}
          {model === "boosting" ? (
            <>
              <Slider label="Rounds" value={rounds} min={0} max={MAX_ROUNDS} onChange={setRounds} />
              <Slider
                label="Learning rate"
                value={eta}
                min={0.02}
                max={1}
                step={0.01}
                onChange={setEta}
                format={(v) => fix(v)}
              />
              <Slider label="Depth" value={boostDepth} min={1} max={4} onChange={setBoostDepth} />
              <Slider
                label="Leaf penalty λ"
                value={lambda}
                min={0}
                max={LAMBDA_MAX}
                step={0.5}
                onChange={setLambda}
                format={(v) => fix(v, 1)}
              />
            </>
          ) : null}

          <button className="lab-button" type="button" onClick={() => setSampleIndex((i) => i + 1)}>
            New sample
          </button>
        </>
      }
      result={
        <>
          Train {fix(trainRmse)} · <strong>Validation {fix(validRmse)}</strong>.{" "}
          {boostRun
            ? `Best ${fix(bestValid)} at round ${bestRound}.`
            : model === "linear"
              ? "A straight line misses the bends. Switch to a tree to fit the jump."
              : model === "tree"
                ? `This tree has ${leafCount} leaves. Increase depth and compare both errors.`
                : "Each tree sees a different sample. Add trees to average out their jumps."}
        </>
      }
      data={
        errors ? (
          <ChartTable
            caption="Root mean square error by round"
            columns={["Round", "Training", "Validation"]}
            rows={boostRun.trainRmse.map((v, i) => [i, fix(v), fix(boostRun.validRmse[i])])}
          />
        ) : (
          <ChartTable
            caption={`True function and ${MODEL_NAMES[model]} prediction every 0.5 in x`}
            columns={["x", "True f(x)", "Model prediction"]}
            rows={tableRows}
          />
        )
      }
    >
      {boostRun && (
        <SegmentedChoice
          label="Plot"
          choices={[
            { id: "fit", label: "Fitted curve" },
            { id: "errors", label: "Error by round" },
          ]}
          value={plot}
          onChange={setPlot}
        />
      )}
      {errors ? (
        <ErrorChart boostRun={boostRun} m={m} />
      ) : (
        <>
          <FitChart {...{ model, chartLabel, train, valid, y, vy, view }} />
          <Legend
            items={[
              { label: "Fit", series: 1 },
              { label: "True curve", series: "ink", kind: "dash" },
              ...(view.prev ? [{ label: "Previous round", series: 2 } as const] : []),
            ]}
          />
          <p className="text-xs hidden sm:block">
            Curve error · {fix(zone.inside)} inside, {fix(zone.outside)} outside.
          </p>
        </>
      )}
    </ConceptLab>
  )
}
