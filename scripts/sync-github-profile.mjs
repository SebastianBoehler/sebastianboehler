import { mkdir, writeFile } from "node:fs/promises"
import path from "node:path"
import { fetchContributionYear } from "./lib/github-contribution-data.mjs"
import { ensureGhAuth, runGhRestJson } from "./lib/github-gh-client.mjs"
import { USERNAME } from "./lib/github-profile-config.mjs"
import { renderContributionSvg } from "./lib/github-profile-render.mjs"

// README.md is hand-written. Only refresh the contribution assets.
async function main() {
  await ensureGhAuth()
  const profile = await runGhRestJson(`users/${USERNAME}`)
  const startYear = new Date(profile.created_at).getUTCFullYear()
  const endYear = new Date().getUTCFullYear()
  const contributionYears = await Promise.all(
    Array.from({ length: endYear - startYear + 1 }, (_, offset) =>
      fetchContributionYear({ username: USERNAME, year: startYear + offset })
    )
  )

  await mkdir(path.resolve("assets"), { recursive: true })
  await writeFile(path.resolve("assets/github-contributions-all-years.svg"), renderContributionSvg(contributionYears, "dark"))
  await writeFile(path.resolve("assets/github-contributions-all-years-dark.svg"), renderContributionSvg(contributionYears, "dark"))
  await writeFile(path.resolve("assets/github-contributions-all-years-light.svg"), renderContributionSvg(contributionYears, "light"))
}

main().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
