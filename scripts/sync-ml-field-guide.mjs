// Run with Node after editing the sibling ml-field-guide repo. The portfolio
// serves this snapshot directly, so production builds need no second checkout.
import { copyFileSync, mkdirSync, readFileSync, readdirSync, unlinkSync, writeFileSync } from "node:fs"
import { dirname, resolve } from "node:path"

import { absoluteUrl } from "../src/lib/site.ts"
import { renderGuide } from "./lib/render-guide.mjs"

const source = resolve(import.meta.dirname, "../../ml-field-guide")
const target = resolve(import.meta.dirname, "../public/ml-field-guide")
const read = (file) => readFileSync(resolve(source, file), "utf8")
const html = read("index.html")
const scripts = [...html.matchAll(/<script src="(js\/[\w/-]+\.js)"/g)].map((match) => match[1])
const clips = JSON.parse(read("js/narration/clips.js").split("Engine.voice.clips = ")[1])
const files = [
  "css/style.css", "fonts/sans.woff2", "fonts/OFL.txt", ...scripts,
  ...Object.keys(clips).map((key) => `audio/${key}.mp3`),
]

for (const file of files) {
  const destination = resolve(target, file)
  mkdirSync(dirname(destination), { recursive: true })
  copyFileSync(resolve(source, file), destination)
}

const template = html
  .replaceAll(/(src|href)="(js|css)\//g, '$1="/ml-field-guide/$2/')
  .replace("<script>Guide.start()", `<script src="/ml-field-guide/js/topics.js"></script>
<script src="/ml-field-guide/js/site.js"></script>
<script>Engine.voice.dir = "/ml-field-guide/audio/"; Guide.start(GuideSite)`)
  .replace("<nav>", '<nav><a href="/#projects">Sebastian Böhler</a>')
  .replace("</head>", `<link rel="canonical" href="${absoluteUrl("/ml-field-guide")}">
<meta name="robots" content="index,follow">
<meta property="og:type" content="website">
<meta property="og:title">
<meta property="og:description">
<meta property="og:url">
<script type="application/ld+json"></script>
<style>
body:not([data-view=lesson]) header nav a[href="/ml-field-guide"],
body[data-view=lesson] header nav a[href="/#projects"]{display:none}
@media (scripting:enabled){
  .strip .thumb:empty{aspect-ratio:16/9}
  #film:empty{padding-top:calc(56.25% + 154px)}
  @media(max-width:760px){#film:empty{padding-top:calc(69.23% + 182px)}}
}
</style>
</head>`)

const pages = await renderGuide(source, target, template)
const folder = resolve(target, "pages")
mkdirSync(folder, { recursive: true })
for (const [slug, content] of Object.entries(pages)) {
  writeFileSync(resolve(slug === "index" ? target : folder, slug + ".html"), content)
}
for (const file of readdirSync(folder)) {
  if (file.endsWith(".html") && !Object.hasOwn(pages, file.slice(0, -5))) unlinkSync(resolve(folder, file))
}
console.log(`Rendered ${Object.keys(pages).length} pages with ${Object.keys(clips).length} narration clips.`)
