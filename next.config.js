const path = require("path")

/** @type {import('next').NextConfig} */
const nextConfig = {
  outputFileTracingRoot: path.join(__dirname),
  async rewrites() {
    return [{ source: "/ml-field-guide", destination: "/ml-field-guide/index.html" }]
  },
  async redirects() {
    return [
      // Fragment-free Location lets browsers carry old bookmarks such as /research#publications.
      ...["/research", "/projects", "/neurips", "/sydney"].map((source) => ({
        source, destination: "/", permanent: true,
      })),
      { source: "/cv", destination: "/sebastian_boehler_cv.pdf", permanent: false },
    ]
  },
}

module.exports = nextConfig
