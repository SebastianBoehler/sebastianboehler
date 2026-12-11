import { USERNAME } from "./github-profile-config.mjs"

export function renderContributionSvg(years, theme = "dark") {
  const descendingYears = [...years].sort((a, b) => b.year - a.year)
  const width = 760
  const paddingX = 22
  const labelWidth = 126
  const cell = 7
  const gap = 2
  const cellPitch = cell + gap
  const rowHeight = 62
  const headerHeight = 76
  const footerHeight = 20
  const gridWidth = cell * 53 + gap * 52
  const chartWidth = labelWidth + gridWidth
  const panelWidth = chartWidth + paddingX * 2
  const height = headerHeight + descendingYears.length * rowHeight + footerHeight
  const xOffset = Math.floor((width - panelWidth) / 2)
  const palette =
    theme === "light"
      ? {
          background: "#ffffff",
          panelStroke: "#d8dee4",
          bodyText: "#1f2328",
          mutedText: "#57606a",
          colors: ["#ebedf0", "#9be9a8", "#40c463", "#30a14e", "#216e39"],
        }
      : {
          background: "#0d1117",
          panelStroke: "#30363d",
          bodyText: "#f0f6fc",
          mutedText: "#8b949e",
          colors: ["#161b22", "#0e4429", "#006d32", "#26a641", "#39d353"],
        }
  const fontFamily = '-apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif'
  const legend = palette.colors.map((color, index) => {
    const x = xOffset + paddingX + chartWidth - 100 + index * 16
    return `<rect x="${x}" y="39" width="9" height="9" rx="2" fill="${color}" />`
  })
  const rows = descendingYears.flatMap((yearData, index) => {
    const rowY = headerHeight + index * rowHeight
    const cells = yearData.cells.map((entry) => {
      const x = xOffset + paddingX + labelWidth + entry.week * cellPitch
      const y = rowY + 8 + entry.day * cellPitch
      return `<rect x="${x}" y="${y}" width="${cell}" height="${cell}" rx="2" fill="${palette.colors[entry.level]}" />`
    })

    return [
      `<text x="${xOffset + paddingX}" y="${rowY + 20}" fill="${palette.bodyText}" font-size="14" font-weight="600">${yearData.year}</text>`,
      `<text x="${xOffset + paddingX}" y="${rowY + 38}" fill="${palette.mutedText}" font-size="10">${yearData.total.toLocaleString("en-US")} contributions</text>`,
      ...cells,
    ]
  })

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-labelledby="title desc">
  <title id="title">All GitHub contribution years for ${USERNAME}</title>
  <desc id="desc">Stacked yearly GitHub contribution heatmaps from ${descendingYears.at(-1)?.year ?? ""} to ${descendingYears[0]?.year ?? ""}, newest year first.</desc>
  <style>text { font-family: ${fontFamily}; }</style>
  <rect x="${xOffset}" y="8" width="${panelWidth}" height="${height - 16}" rx="8" fill="${palette.background}" stroke="${palette.panelStroke}"/>
  <text x="${xOffset + paddingX}" y="40" fill="${palette.bodyText}" font-size="16" font-weight="600">GitHub contribution history</text>
  <text x="${xOffset + paddingX + chartWidth - 134}" y="48" fill="${palette.mutedText}" font-size="10">Less</text>
  ${legend.join("\n  ")}
  <text x="${xOffset + paddingX + chartWidth - 20}" y="48" fill="${palette.mutedText}" font-size="10">More</text>
  ${rows.join("\n  ")}
</svg>
`
}
