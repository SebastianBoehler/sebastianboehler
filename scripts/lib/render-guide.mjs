import { createRequire } from "node:module"
import { resolve } from "node:path"
import { siteUrl } from "../../src/lib/site.ts"

// Use the author's existing Chrome setup at sync time. The deployment needs
// neither Chrome nor a copy of the development repository.
export async function renderGuide(source, target, template) {
  const { chromium } = createRequire(resolve(source, "package.json"))("playwright-core")
  const browser = await chromium.launch({ channel: "chrome" })
  try {
    const page = await browser.newPage()
    const base = siteUrl + "/ml-field-guide"
    const errors = []
    page.on("pageerror", (e) => errors.push(e))
    // Resolve every request from this checkout, including the first HTML.
    await page.route("**/*", (route) => {
      const url = route.request().url()
      if (url === base) return route.fulfill({ contentType: "text/html", body: template })
      if (!url.startsWith(base + "/")) return route.abort()
      return route.fulfill({ path: resolve(target, url.slice(base.length + 1)) })
    })
    await page.goto(base)
    if (errors.length) throw errors[0]
    await page.waitForSelector(".concepts li")
    const pages = await page.evaluate(() => {
      function snapshot() {
        const root = document.documentElement.cloneNode(true)
        // The player creates its own controls and graphics on load. Keep the
        // real headings, notes and links accessible before JS runs.
        for (const element of root.querySelectorAll("#film, .thumb")) element.replaceChildren()
        return "<!doctype html>\n" + root.outerHTML.replace(/[ \t]+$/gm, "") + "\n"
      }
      const result = { index: snapshot() }
      for (const { id, chain } of Object.values(Guide.lessons)) {
        GuideSite.navigate("#/" + chain + "/" + id)
        if (window.__player.lesson.id !== id) throw Error("Failed to render " + id)
        result[location.pathname.split("/").pop()] = snapshot()
      }
      return result
    })
    if (errors.length) throw errors[0]
    return pages
  } finally {
    await browser.close()
  }
}
