// Run with Node and the same Chrome setup as sync-ml-field-guide.mjs.
import assert from "node:assert/strict"
import { createRequire } from "node:module"
import { resolve } from "node:path"
import { setTimeout as delay } from "node:timers/promises"
import { siteUrl } from "../src/lib/site.ts"

const source = resolve(import.meta.dirname, "../../ml-field-guide/package.json")
const { chromium } = createRequire(source)("playwright-core")
const folder = resolve(import.meta.dirname, "../public/ml-field-guide")
const base = siteUrl + "/ml-field-guide/"
const browser = await chromium.launch({ channel: "chrome" })
try {
  const page = await browser.newPage()
  await page.route("**/*", (route) => {
    const url = route.request().url()
    if (!url.startsWith(base)) return route.abort()
    const file = url === base + "overfitting" ? "pages/overfitting.html" : url.slice(base.length)
    return route.fulfill({ path: resolve(folder, file) })
  })
  await page.goto(base + "overfitting")
  await page.waitForFunction(() => window.__player)
  const { key, start } = await page.evaluate(() => {
    const p = window.__player
    const line = p.film.beats.find((b) => b.cap?.startsWith("The curve may have overfit"))
    p.seek(line.start - 0.24)
    window.seeks = []
    p.audio.addEventListener("seeking", () => window.seeks.push(p.audio.currentTime))
    return { key: line.voice.key, start: line.start }
  })

  // Hold back the real recording longer than the old player's catch-up threshold.
  const url = base + "audio/" + key + ".mp3"
  await page.route(url, async (route) => {
    await delay(650)
    await route.fallback()
  })
  await page.locator(".controls .play").click()
  await page.waitForFunction(() => __player.audio.currentTime > 0.5)
  const paused = await page.evaluate(() => {
    const p = window.__player
    p.pause()
    return { time: p.audio.currentTime, film: p.t, src: p.audio.src }
  })
  assert.equal(paused.src, url)
  assert.ok(Math.abs(paused.film - start - paused.time) < 0.1)
  await delay(400)
  assert.equal(await page.evaluate(() => __player.audio.currentTime), paused.time)
  await page.evaluate(() => {
    const p = window.__player
    p.audio.addEventListener("ended", () => { window.finished = true }, { once: true })
    p.play()
  })
  await page.waitForFunction((start) => __player.film.beats[__player.current.index].start > start, start)
  assert.equal(await page.evaluate(() => window.finished), true, "The player left before the line ended")
  assert.deepEqual(await page.evaluate(() => window.seeks), [], "The player skipped part of the recording")
  console.log("Overfitting narration survived delayed loading, pause, resume and the next transition.")
} finally {
  await browser.close()
}
