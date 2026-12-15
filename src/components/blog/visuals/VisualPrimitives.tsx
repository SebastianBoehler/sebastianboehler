"use client"

export interface Choice<T extends string> {
  id: T
  label: string
}

export function SegmentedChoice<T extends string>({
  label,
  choices,
  value,
  onChange,
}: {
  label: string
  choices: readonly Choice<T>[]
  value: T
  onChange: (value: T) => void
}) {
  return (
    <div className="lab-segmented" role="group" aria-label={label}>
      {choices.map((choice) => (
        <button key={choice.id} type="button" aria-pressed={value === choice.id} onClick={() => onChange(choice.id)}>
          {choice.label}
        </button>
      ))}
    </div>
  )
}

export function Picker<T extends string>({
  label,
  choices,
  value,
  onChange,
}: {
  label: string
  choices: readonly Choice<T>[]
  value: T
  onChange: (value: T) => void
}) {
  return (
    <label className="lab-picker">
      {label}
      <select value={value} onChange={(event) => onChange(event.target.value as T)}>
        {choices.map(({ id, label }) => (
          <option key={id} value={id}>
            {label}
          </option>
        ))}
      </select>
    </label>
  )
}
