// Run with Node after editing the sibling ml-field-guide repo. The portfolio
// serves this snapshot directly, so production builds need no second checkout.
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs"
import { dirname, resolve } from "node:path"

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

// Keep hash navigation on the extensionless URL. A <base> tag would redirect
// lesson links as well as assets.
const page = html
  .replaceAll(/(src|href)="(js|css)\//g, '$1="/ml-field-guide/$2/')
  .replace("Guide.start()", 'Engine.voice.dir = "/ml-field-guide/audio/"; Guide.start()')
  .replace("<nav>", '<nav><a href="/#projects">Sebastian Böhler</a>')
  .replace("</head>", `<style>
body:not([data-view=lesson]) header nav a[href="#/"],
body[data-view=lesson] header nav a[href="/#projects"]{display:none}
</style>
</head>`)

writeFileSync(resolve(target, "index.html"), page)
console.log(`Copied ${scripts.length} scripts and ${Object.keys(clips).length} narration clips.`)
