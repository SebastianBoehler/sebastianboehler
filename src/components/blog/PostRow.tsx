import Link from "next/link"
import { ArrowUpRight } from "lucide-react"
import type { BlogPostMeta } from "@/lib/blog"

const dateFormatter = new Intl.DateTimeFormat("en-US", {
  month: "short", day: "numeric", year: "numeric", timeZone: "UTC",
})

export function PostRow({ post, featured = false }: { post: BlogPostMeta; featured?: boolean }) {
  return (
    <article className={featured ? "essay-index__entry essay-index__entry--latest" : "essay-index__entry"}>
      <Link className="folio-row essay-index__row" href={`/blog/${post.slug}`} aria-label={`Read ${post.title}`}>
        <div className="folio-index">
          {featured && <span className="essay-index__latest">Latest essay</span>}
          <time dateTime={post.date}>{dateFormatter.format(new Date(`${post.date}T00:00:00Z`))}</time>
        </div>
        <div><h2>{post.title}</h2><p>{post.description}</p></div>
        <ArrowUpRight className="folio-row-arrow" size={19} aria-hidden="true" />
      </Link>
    </article>
  )
}
