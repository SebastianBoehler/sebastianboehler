import type { MetadataRoute } from "next"
import { readdir } from "node:fs/promises"
import { getBlogPosts } from "@/lib/blog"
import { absoluteUrl } from "@/lib/site"

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const posts = await getBlogPosts()
  const lessons = await readdir("public/ml-field-guide/pages")
  const now = new Date()

  return [
    {
      url: absoluteUrl("/"),
      lastModified: now,
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: absoluteUrl("/ml-field-guide"),
      changeFrequency: "monthly",
      priority: 0.8,
    },
    ...lessons.filter((name) => name.endsWith(".html")).sort().map((name) => ({
      url: absoluteUrl(`/ml-field-guide/${name.slice(0, -5)}`),
    })),
    {
      url: absoluteUrl("/blog"),
      lastModified: posts[0]?.date ? new Date(posts[0].date) : now,
      changeFrequency: "weekly",
      priority: 0.8,
    },
    ...posts.map((post) => ({
      url: absoluteUrl(`/blog/${post.slug}`),
      lastModified: new Date(post.date),
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
  ]
}
