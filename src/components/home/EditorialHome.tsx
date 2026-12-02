import Link from "next/link"
import { ArrowDown, ArrowUpRight } from "lucide-react"
import { profile } from "@/content/profile"
import { competitions, projects, publications } from "@/content/work"
import type { BlogPostMeta } from "@/lib/blog"

function PortalFigure() {
  const traces = Array.from({ length: 22 }, (_, i) => {
    const points = Array.from({ length: 145 }, (_, j) => {
      const t = j / 144 * Math.PI * 2
      const r = 1 + .21 * Math.cos(3 * t + i * .093) + .09 * Math.sin(2 * t - i * .12)
      const x = 349 + Math.cos(t) * r * (148 + i * 5.3) + i * .7
      const y = 273 + Math.sin(t) * r * (128 + i * 4.5) - Math.cos(t) * (38 + i * .9)
      return `${x.toFixed(1)},${y.toFixed(1)}`
    })
    return <polyline key={i} points={points.join(" ")} opacity={.32 + (i % 5) * .115} />
  })
  return (
    <figure className="editorial-hero__figure" aria-hidden="true">
      <svg viewBox="0 0 640 520" fill="none" focusable="false">
        <path className="editorial-gridline" d="M25 42H615V478H25z M25 151H615 M25 260H615 M25 369H615 M172.5 42V478 M320 42V478 M467.5 42V478" />
        <path className="editorial-gridline" d="M25 35V49M18 42H32 M615 35V49M608 42H622 M25 471V485M18 478H32 M615 471V485M608 478H622" />
        <g className="editorial-traces" transform="translate(41.88 32.76) scale(.88)">{traces}</g>
        <circle cx="349" cy="273" r="3" fill="currentColor" />
        <path className="editorial-gridline" d="M316 273H339M359 273H382M349 240V263M349 283V306" />
      </svg>
      <figcaption>Contour study <span>Illustration</span></figcaption>
    </figure>
  )
}

const learn = competitions.find((item) => item.id === "learn2design")!
const quant = competitions.find((item) => item.id === "start-hack")!
const paper = publications[0]

function External({ href, children }: { href: string; children: React.ReactNode }) {
  return <a className="editorial-link" href={href}>{children} <ArrowUpRight size={16} aria-hidden="true" /></a>
}

export function EditorialHome({ posts }: { posts: BlogPostMeta[] }) {
  return (
    <div className="editorial">
      <section className="editorial-hero" aria-labelledby="editorial-title">
        <div className="editorial-wrap editorial-hero__inner">
          <div className="editorial-hero__copy">
            <h1 id="editorial-title">Sebastian<br />Böhler<span>.</span></h1>
            <p className="editorial-hero__role">Research &amp; engineering</p>
            <p className="editorial-hero__intro">I build simulators and learning systems for scientific design, robotics and speech. I study computer science in Tübingen and run Sunderlabs.</p>
            <div className="editorial-actions">
              <a className="editorial-button" href="#projects">Selected work <ArrowDown size={16} aria-hidden="true" /></a>
              <External href={profile.cv.href}>CV</External>
            </div>
          </div>
          <PortalFigure />
        </div>
        <aside className="editorial-event editorial-wrap" id="neurips-sydney" aria-label="NeurIPS Sydney">
          <div><strong>NeurIPS Sydney</strong><span>Learn2Design talk &amp; poster · Friday, 11 December 2026</span></div>
          <Link className="editorial-link" href="/neurips#neurips-sydney">Talk &amp; venue <ArrowUpRight size={16} aria-hidden="true" /></Link>
        </aside>
      </section>

      <section className="editorial-wrap editorial-work" id="projects" aria-labelledby="editorial-work-title">
        <div className="editorial-heading">
          <h2 id="editorial-work-title" data-anchor-focus tabIndex={-1}>Selected work</h2>
          <p>Three projects, with results and sources.</p>
        </div>

        <article className="editorial-feature">
          <div className="editorial-feature__copy">
            <p className="editorial-project-type">01 / Simulation</p>
            <h3>Brazen</h3>
            <p>MuJoCo-compatible physics on Apple GPUs. Built at Sunderlabs to run thousands of robot environments in parallel on a Mac.</p>
            <External href="https://github.com/sunderlabs-ug/brazen">Source &amp; benchmarks</External>
          </div>
          <figure className="editorial-benchmark" aria-label="Panda peg insertion: 1.855 million Brazen physics steps per second and 3.97 times MuJoCo C throughput">
            <span className="editorial-benchmark__value" aria-hidden="true">3.97<span>×</span></span>
            <div className="editorial-benchmark__bars" aria-hidden="true">
              <div><span>MuJoCo C</span><i style={{ "--bar-width": "25.2%" } as React.CSSProperties} /></div>
              <div><span>Brazen</span><i style={{ "--bar-width": "100%" } as React.CSSProperties} /></div>
            </div>
            <figcaption>Panda peg insertion · M4 Max · 16,384 environments. 1.855M steps/s vs. 0.467M for MuJoCo C on 14 CPU threads on the same Mac.</figcaption>
          </figure>
        </article>

        <div className="editorial-pair">
          <article>
            <p className="editorial-project-type">02 / Scientific design</p>
            <h3>Learn2Design</h3>
            <p className="editorial-proof">13th of 110 <span>Final round</span></p>
            <p>Optimizing gravitational-wave detector designs in a differentiable simulator.</p>
            <External href={learn.links[0].href}>Official leaderboard</External>
          </article>
          <article>
            <p className="editorial-project-type">03 / Applied agents</p>
            <h3>QuantCo challenge</h3>
            <p className="editorial-proof">1st of 12 <span>Teams</span></p>
            <p>Our team built an agent that priced simulated insurance claims against a 60-second deadline.</p>
            <External href={quant.links[0].href}>Code &amp; report</External>
          </article>
        </div>
      </section>

      <section className="editorial-archive" id="research" aria-labelledby="editorial-research-title">
        <div className="editorial-wrap">
          <div className="editorial-heading"><h2 id="editorial-research-title" data-anchor-focus tabIndex={-1}>Research &amp; writing</h2></div>
          <div className="editorial-archive__grid">
            <div>
              <h3>Publication</h3>
              <p>{paper.title}</p>
              <p className="editorial-muted">{paper.venue}</p>
              <External href={paper.links[0].href}>Read the paper</External>
              <Link className="editorial-link editorial-archive__follow" href="/neurips">More competition results <ArrowUpRight size={16} aria-hidden="true" /></Link>
            </div>
            <div id="writing">
              <h3>Recent writing</h3>
              <ul>{posts.slice(0, 3).map((post) => <li key={post.slug}><Link className="editorial-link" href={`/blog/${post.slug}`}>{post.title} <ArrowUpRight size={16} aria-hidden="true" /></Link></li>)}</ul>
              <Link className="editorial-link editorial-archive__follow" href="/blog">All posts <ArrowUpRight size={16} aria-hidden="true" /></Link>
            </div>
          </div>
        </div>
      </section>
      <div className="editorial-wrap editorial-project-index">
        <details>
          <summary>More projects</summary>
          <ul>{projects.map((project) => (
            <li key={project.id}>
              <External href={project.links[0].href}>{project.name}</External>
              <p>{project.summary} {project.status}</p>
            </li>
          ))}</ul>
        </details>
      </div>
      <section id="background" className="editorial-wrap editorial-end" aria-labelledby="editorial-background-title">
        <div>
          <h2 id="editorial-background-title">Background</h2>
          <p>M.Sc. Computer Science at the University of Tübingen. Research assistant at the Hector Research Institute. Founder of <a href="https://sunderlabs.com">Sunderlabs</a>.</p>
          <External href={profile.cv.href}>Full CV</External>
        </div>
        <div id="contact">
          <h2>Get in touch</h2>
          <p>Open to research collaborations and internships, including quantitative research.</p>
          <External href={`mailto:${profile.email}`}>{profile.email}</External>
        </div>
      </section>
    </div>
  )
}
