const path = require("path")

/** @type {import('next').NextConfig} */
const nextConfig = {
  outputFileTracingRoot: path.join(__dirname),
  async rewrites() {
    return [
      { source: "/ml-field-guide", destination: "/ml-field-guide/index.html" },
      { source: "/ml-field-guide/:slug([a-z0-9-]+)", destination: "/ml-field-guide/pages/:slug.html" },
    ]
  },
  async redirects() {
    return [
      { source: "/ml-field-guide/index.html", destination: "/ml-field-guide", permanent: true },
      { source: "/ml-field-guide/pages/:slug.html", destination: "/ml-field-guide/:slug", permanent: true },
      // Fragment-free Location lets browsers carry old bookmarks such as /research#publications.
      ...["/research", "/projects", "/neurips", "/sydney"].map((source) => ({
        source, destination: "/", permanent: true,
      })),
      { source: "/cv", destination: "/sebastian_boehler_cv.pdf", permanent: false },
    ]
  },
}

module.exports = nextConfig
