// Orthographic projection of a torus knot, sampled once at build time.
const points = Array.from({ length: 901 }, (_, i) => {
  const t = i * Math.PI / 450
  const radius = 89 + 34 * Math.cos(27 * t)
  const x = radius * Math.cos(2 * t)
  const y = radius * Math.sin(2 * t) * .59 + 27 * Math.sin(27 * t)
  return `${x.toFixed(1)},${y.toFixed(1)}`
}).join(" ")

export function Orbit() {
  return (
    <svg className="orbit" viewBox="-130 -105 260 210" aria-hidden="true">
      <polyline points={points} transform="rotate(-20)" fill="none" stroke="currentColor" strokeWidth=".85" />
    </svg>
  )
}
