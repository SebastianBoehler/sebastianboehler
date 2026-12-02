import Link from "next/link"
import { ArrowDown, ArrowUpRight } from "lucide-react"
import { profile } from "@/content/profile"
import { competitions, projects, publications } from "@/content/work"
import { BrazenFigure } from "@/components/site/BrazenFigure"
import type { BlogPostMeta } from "@/lib/blog"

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
            <h1 id="editorial-title">Sebastian Böhler</h1>
            <p className="editorial-hero__role">Research &amp; engineering</p>
            <p className="editorial-hero__intro">I build simulators and learning systems for scientific design, robotics and speech. I study computer science in Tübingen and run Sunderlabs.</p>
            <div className="editorial-actions">
              <a className="editorial-button" href="#projects">Selected work <ArrowDown size={16} aria-hidden="true" /></a>
              <External href={profile.cv.href}>CV</External>
            </div>
          </div>
          <BrazenFigure priority />
        </div>
        <aside className="editorial-event editorial-wrap" id="neurips-sydney" aria-label="NeurIPS Sydney">
          <div><strong>NeurIPS Sydney</strong><span>Learn2Design talk &amp; poster · Friday, 11 December 2026</span></div>
          <Link className="editorial-link" href="/neurips#neurips-sydney">Talk &amp; venue <ArrowUpRight size={16} aria-hidden="true" /></Link>
        </aside>
      </section>

      <section className="editorial-wrap editorial-work" id="projects" aria-labelledby="editorial-work-title">
        <div className="editorial-heading">
          <h2 id="editorial-work-title" data-anchor-focus tabIndex={-1}>Selected work</h2>
          <Link className="editorial-link" href="/projects">All projects <ArrowUpRight size={16} aria-hidden="true" /></Link>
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
              <Link className="editorial-link editorial-archive__follow" href="/research">Research and results <ArrowUpRight size={16} aria-hidden="true" /></Link>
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
