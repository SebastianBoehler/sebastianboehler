import Link from "next/link"
import type { BlogPostMeta } from "@/lib/blog"
import { FolioJump, PageCover, SectionTitle, SourceLinks } from "@/components/site/PageCover"
import { profile } from "@/content/profile"
import { overview } from "@/content/overview"
import { competitions, projects } from "@/content/work"

const selectedResults = [...competitions].sort((a, b) => overview.results[a.id].order - overview.results[b.id].order)
const links = [
  { label: "Workshop programme", href: "https://neurips.cc/virtual/2026/loc/sydney/competition/137689" },
  { label: "Official results", href: "https://github.com/artificial-scientist-lab/Learn2Design-2026/blob/main/competition_data/round4/leaderboard.csv" },
  { label: "Robot learning in simulation", href: "https://www.sunderlabs.com/results#insertion" },
  { label: "Meet in Sydney", href: `mailto:${profile.email}?subject=Meet%20at%20NeurIPS` },
]

export function NetworkingOverview({ posts }: { posts: BlogPostMeta[] }) {
  return (
    <>
      <PageCover section="Conference / Sydney" title="NeurIPS 2026" description="I’m presenting Learn2Design in Sydney. Here’s where to find the talk, what we worked on, and how to get in touch.">
        <FolioJump href="#neurips-sydney">Talk and poster</FolioJump>
      </PageCover>
      <div className="folio-shell">
        <section className="folio-section folio-dispatch" id="neurips-sydney" aria-labelledby="neurips-sydney-heading">
          <div>
            <h2 id="neurips-sydney-heading">Learn2Design talk &amp; poster</h2>
            <p>Optimizing gravitational-wave detector designs with a differentiable simulator in JAX.</p>
            <SourceLinks links={links} />
          </div>
          <dl className="folio-facts">
            <div><dt>Date</dt><dd><time dateTime="2026-12-11">Friday 11 December</time></dd></div>
            <div><dt>Workshop</dt><dd>08:00–10:15 AEDT</dd></div>
            <div><dt>Venue</dt><dd>ICC Sydney · C4.2</dd></div>
          </dl>
        </section>

        <section className="folio-section" aria-labelledby="neurips-results">
          <SectionTitle id="neurips-results" index="2026">Selected results</SectionTitle>
          {selectedResults.map((item) => {
            const entry = overview.results[item.id]
            const [placing] = item.result.split(" · ")
            const note = item.id === "eeg" ? item.result : placing
            return (
              <article className="folio-row" key={item.id}>
                <p className="folio-index">{entry.context}</p>
                <div><h3>{entry.title}</h3><p className="folio-placement">{note}</p><p>{entry.note}</p><SourceLinks links={item.links.slice(0, 1)} /></div>
              </article>
            )
          })}
        </section>

        <section className="folio-section folio-dispatch" aria-label="More about Sebastian">
          <div>
            <h2>What I’m building</h2>
            <ul className="folio-compact">{projects.filter(({ id }) => id !== "hb-capital").map(({ id, name }) => (
              <li key={id}><Link className="folio-link" href={`/projects#${id}`}>{name}</Link><p>{overview.projects[id].note}</p></li>
            ))}</ul>
          </div>
          <div>
            <h2>More to read</h2>
            <ul className="folio-compact">
              <li><Link className="folio-link" href="/research">Research and papers</Link></li>
              {posts.slice(0, 2).map((post) => <li key={post.slug}><Link className="folio-link" href={`/blog/${post.slug}`}>{post.title}</Link></li>)}
              <li><a className="folio-link" href={profile.cv.href}>Curriculum vitae</a></li>
            </ul>
          </div>
        </section>
      </div>
    </>
  )
}
