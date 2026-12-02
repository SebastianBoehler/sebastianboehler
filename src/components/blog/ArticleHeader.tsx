import Image from "next/image"
import { FolioBack } from "@/components/site/PageCover"
import type { BlogPostMeta } from "@/lib/blog"

const dateFormatter = new Intl.DateTimeFormat("en-US", {
  month: "long", day: "numeric", year: "numeric", timeZone: "UTC",
})

export function ArticleHeader({ post }: { post: BlogPostMeta }) {
  return (
    <header className="essay-header">
      <div className="folio-shell essay-header__inner">
        <FolioBack href="/blog">Writing archive</FolioBack>
        <div className="essay-header__grid">
          <div className="folio-index essay-header__meta">
            <time dateTime={post.date}>{dateFormatter.format(new Date(`${post.date}T00:00:00Z`))}</time>
            {post.tags.length > 0 && <ul aria-label="Topics">{post.tags.map((tag) => <li key={tag}>{tag}</li>)}</ul>}
          </div>
          <div className="essay-header__text">
            <h1>{post.title}</h1>
            <p>{post.description}</p>
          </div>
        </div>
      </div>
      {post.image && (
        <figure className="folio-shell essay-header__image">
          <Image
            src={post.image} alt={post.imageAlt ?? post.title}
            width={1800} height={1404} sizes="(max-width: 46rem) 90vw, 850px"
            priority
          />
        </figure>
      )}
    </header>
  )
}
