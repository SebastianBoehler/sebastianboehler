export interface LandscapeTheme {
  paper: string
  paperOverlay: string
  ink: string
  muted: string
  rule: string
  ruleSoft: string
  accent: string
  fontFamily: string
}

export function readLandscapeTheme(element: HTMLElement): LandscapeTheme {
  const style = getComputedStyle(element)
  const color = (name: string) => style.getPropertyValue(name).trim()
  return {
    paper: color("--lab-paper"),
    paperOverlay: color("--lab-paper"),
    ink: color("--lab-ink"),
    muted: color("--lab-muted"),
    rule: color("--lab-rule"),
    ruleSoft: color("--lab-tint"),
    accent: color("--lab-intervention"),
    fontFamily: style.fontFamily,
  }
}
