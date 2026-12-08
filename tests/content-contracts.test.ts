import { expect, test } from "bun:test"
import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { About } from "../src/components/home/About"
import { Research } from "../src/components/home/Research"
import { NetworkingOverview } from "../src/components/home/NetworkingOverview"
import { education, experience, profile } from "../src/content/profile"
import { competitions, neuripsCompetitions, projects, publications } from "../src/content/work"

function isHttps(href: string) {
  try {
    return new URL(href).protocol === "https:"
  } catch {
    return false
  }
}

test("keeps verified competition results", () => {
  const byId = Object.fromEntries(competitions.map((item) => [item.id, item]))

  expect(byId.fusion.result).toContain("11th, cross-machine generalisation")
  expect(byId.fusion.result).toContain("18th, DIII-D")
  expect(byId.learn2design.result).toContain("13th of 110")
  expect(byId.agenthon.result).toStartWith("2nd of 63, Explainability track")
  expect(competitions[0].id).toBe("agenthon")
  expect(byId.eeg.result).toBe("11th in the sealed final (provisional pending audit) · 84.4% cell-mean balanced accuracy")
  expect(byId["start-hack"].result).toBe("1st of 12 teams in the QuantCo challenge")
  expect(neuripsCompetitions).toContain(byId.eeg)
  expect(neuripsCompetitions).not.toContain(byId["start-hack"])
})

test("keeps experience dates aligned with the CV", () => {
  expect(experience.find((item) => item.organization === "LI.FI")?.period).toBe("Jul 2022–Jul 2023")
  expect(experience[0].role).toBe("Research Assistant")
  expect(education.find((item) => item.role.startsWith("B.Sc."))?.period).toBe("Oct 2024–Dec 2025")
})

test("drops finished or stale entries", () => {
  const text = JSON.stringify({ profile, competitions, projects, publications })
  // No prize amounts until the award payment is verified.
  expect(text).not.toMatch(/prize|\$\s?\d/i)

  expect(text).not.toContain("in preparation")
  expect(text).not.toContain("FlightRL")
})

test("gives every entry at least one https link", () => {
  for (const item of [...competitions, ...projects, ...publications]) {
    expect(item.links.some((link) => isHttps(link.href))).toBe(true)
  }
})

test("ships every research figure it references", async () => {
  for (const item of competitions) {
    if (item.figure) expect(await Bun.file(`public${item.figure.src}`).exists()).toBeTrue()
  }
})

test("renders the competitions with results and figure captions", () => {
  const markup = renderToStaticMarkup(createElement(Research))

  for (const item of competitions) {
    expect(markup).toContain(item.name.replace("&", "&amp;"))
    for (const placing of item.result.split(" · ")) expect(markup).toContain(placing)
  }
  expect(markup).toContain('<p class="entry__result">2nd of 63, Explainability track<span class="entry__result-rest">')
  expect(markup).toContain("<figcaption>")
})

test("renders experience and education from the authored timeline", () => {
  const markup = renderToStaticMarkup(createElement(About))

  for (const item of [...experience, ...education]) expect(markup).toContain(item.period)
})

test("networking overview keeps results qualified and HB Capital in the background", () => {
  const markup = renderToStaticMarkup(createElement(NetworkingOverview, { posts: [] }))

  expect(markup.indexOf("QuantCo challenge")).toBeLessThan(markup.indexOf("Agenthon"))
  expect(markup).toContain("provisional pending audit")
  expect(markup).toContain("Explainability track")
  expect(markup).toContain("Hardware policy tests next")
  expect(markup).not.toContain("HB Capital")
  expect(markup).toContain('href="/sebastian_boehler_cv.pdf"')
  expect(markup).toContain("mailto:contact@sebastian-boehler.com")
  expect(markup.match(/<h1\b/g)).toHaveLength(1)
})

test("networking overview links to public NeurIPS talk and work", () => {
  const markup = renderToStaticMarkup(createElement(NetworkingOverview, { posts: [] }))
  const card = markup.match(/<section[^>]*id="neurips-sydney"[^>]*>[\s\S]*?<\/section>/)?.[0]
  expect(card).toBeDefined()
  expect(card).toContain("Friday 11 December")
  expect(card).toContain("08:00–10:15 AEDT")
  expect(card).toContain("ICC Sydney · C4.2")
  expect(card).toContain('href="https://neurips.cc/virtual/2026/loc/sydney/competition/137689"')
  expect(card).toContain("Official results")
  expect(card).toContain('href="https://www.sunderlabs.com/results#insertion"')
  expect(card).toContain("Robot learning in simulation")
  expect(card).toContain("mailto:contact@sebastian-boehler.com")
  expect(card).not.toContain("Learn2Design-2026-research")
})

test("academic homepage makes contact and research scannable without publishing private sources", async () => {
  const { EditorialHome } = await import("../src/components/home/EditorialHome")
  const markup = renderToStaticMarkup(createElement(EditorialHome, { posts: [] }))
  const intro = markup.match(/<section[^>]*aria-labelledby="editorial-title"[^>]*>[\s\S]*?<\/section>/)?.[0]
  expect(intro).toBeDefined()
  expect(intro).toContain("Machine learning, simulation")
  expect(intro).toContain("mailto:contact@sebastian-boehler.com")
  expect(intro).toContain("https://www.linkedin.com/in/sebastian-boehler/")
  expect(intro).toContain("https://github.com/SebastianBoehler")
  expect(intro).toContain("/sebastian_boehler_cv.pdf")
  expect(intro).not.toContain("Sunderlabs")
  expect(markup).toContain("<details")
  expect(markup.indexOf("NeurIPS Sydney")).toBeLessThan(markup.indexOf('id="publications"'))
  expect(markup.indexOf('id="research"')).toBeLessThan(markup.indexOf('id="projects"'))
  expect(markup).toContain("13th of 110")
  expect(markup).toContain("11th, cross-machine generalisation")
  expect(markup).toContain("3.97×")
  const background = markup.match(/<section[^>]*id="background"[^>]*>[\s\S]*?<\/section>/)?.[0]
  expect(background).toContain("M.Sc. Computer Science")
  expect(background).toContain("B.Sc. Computer Science")
  expect(background).toContain("IU International University of Applied Sciences")
  expect(markup).toContain('href="/blog"')
  for (const id of ["neurips-sydney", "brazen", "fusion", "agenthon", "learn2design", "quadruped", "quantco"]) {
    expect(markup).toContain(`id="${id}"`)
  }
  const papers = markup.match(/<section[^>]*id="publications"[^>]*>[\s\S]*?<\/section>/)?.[0]
  for (const paper of publications) {
    expect(papers).toContain(paper.title)
    expect(papers).toContain(paper.links[0].href)
  }
  expect(markup).toContain("https://doi.org/10.1109/ICETSIS68266.2026.11549360")
  expect(markup).not.toContain("Learn2Design-2026-research")
  expect(markup).not.toContain("github.com/SebastianBoehler/difo")
  expect(markup.match(/<h1\b/g)).toHaveLength(1)
  for (const id of ["projects", "research", "writing", "background", "contact"]) expect(markup).toContain(`id="${id}"`)
})
