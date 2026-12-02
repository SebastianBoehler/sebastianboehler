import type { Metadata } from "next"
import { FolioJump, PageCover } from "@/components/site/PageCover"
import { PostRow } from "@/components/blog/PostRow"
import { getBlogPosts } from "@/lib/blog"
import { absoluteUrl, site } from "@/lib/site"

export const metadata: Metadata = {
  title: "Blog",
  description: "Notes on machine learning, research software, and AI-assisted engineering.",
  alternates: {
    canonical: "/blog",
  },
  openGraph: {
    title: `Blog | ${site.name}`,
    description: "Notes on machine learning, research software, and AI-assisted engineering.",
    url: absoluteUrl("/blog"),
    type: "website",
    siteName: site.name,
  },
  twitter: {
    card: "summary",
    title: `Blog | ${site.name}`,
    description: "Notes on machine learning, research software, and AI-assisted engineering.",
  },
}

export default async function BlogPage() {
  const posts = await getBlogPosts()
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "Blog",
    "@id": `${absoluteUrl("/blog")}#blog`,
    name: "Sebastian Boehler Blog",
    url: absoluteUrl("/blog"),
    description: metadata.description,
    author: {
      "@id": `${site.url}/#person`,
    },
    blogPost: posts.map((post) => ({
      "@type": "BlogPosting",
      headline: post.title,
      description: post.description,
      datePublished: post.date,
      url: absoluteUrl(`/blog/${post.slug}`),
    })),
  }

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <PageCover section="Portfolio / Writing" title="Writing archive" description="Notes on machine learning, research software, and building with AI. Some essays include interactive experiments.">
        <FolioJump href="#essay-index">Browse the essays</FolioJump>
      </PageCover>
      <section id="essay-index" className="folio-shell folio-section" aria-label="Essays in publication order">
        {posts.map((post, index) => <PostRow key={post.slug} post={post} featured={index === 0} />)}
      </section>
    </>
  )
}
