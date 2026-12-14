import { expect, test } from "bun:test"
import { readdir } from "node:fs/promises"
import robots from "@/app/robots"
import sitemap from "@/app/sitemap"
import { absoluteUrl } from "@/lib/site"

test("the guide links every narrated lesson without relying on scripts or fragments", async () => {
  const root = "public/ml-field-guide"
  const home = await Bun.file(root + "/index.html").text()
  const files = (await readdir(root + "/pages")).filter((file) => file.endsWith(".html"))
  const urls = new Set((await sitemap()).map(({ url }) => url))
  const titles = new Set<string>()
  const descriptions = new Set<string>()
  expect(robots().sitemap).toBe(absoluteUrl("/sitemap.xml"))
  expect(robots().rules).toContainEqual({ userAgent: "*", allow: "/" })
  expect(urls.has(absoluteUrl("/ml-field-guide"))).toBeTrue()
  expect(files.length).toBeGreaterThanOrEqual(64)
  expect(home.match(/data-thumb=/g)).toHaveLength(files.length)
  expect(home).not.toContain('href="#/')

  for (const file of files) {
    const path = "/ml-field-guide/" + file.slice(0, -5)
    const page = await Bun.file(root + "/pages/" + file).text()
    const url = absoluteUrl(path)
    expect(home).toContain(`href="${path}"`)
    expect(urls.has(url)).toBeTrue()
    expect(page).toContain(`<link rel="canonical" href="${url}">`)
    expect(page).toContain('<meta name="robots" content="index,follow">')
    expect(page).toMatch(/<div class="named">.*<h2>[^<]+<\/h2><p>/)
    expect(page).toMatch(/<h1[^>]*>[^<]+<\/h1>/)
    expect(page).not.toContain('href="#/')
    const data = JSON.parse(page.split('<script type="application/ld+json">')[1].split("</script>")[0])
    expect(data).toMatchObject({ "@type": "LearningResource", url, isAccessibleForFree: true })
    expect(page).toContain(`<meta name="description" content="${data.description}">`)
    const title = page.match(/<title>(.+?)<\/title>/)?.[1]
    expect(title).toContain("ML Field Guide")
    titles.add(title!)
    descriptions.add(data.description)
  }
  expect(titles.size).toBe(files.length)
  expect(descriptions.size).toBe(files.length)
})
