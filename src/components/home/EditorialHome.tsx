import Link from "next/link"
import type { CSSProperties, ReactNode } from "react"
import { education, experience, leadership, profile } from "@/content/profile"
import { competitions, projects, publications } from "@/content/work"
import type { Competition, Link as WorkLink } from "@/content/work"
import { quadrupedDemo } from "@/components/site/WorkArtifacts"
import type { BlogPostMeta } from "@/lib/blog"
import { Orbit } from "./Orbit"

const selectedProjects = [
  {
    id: "brazen",
    name: "Brazen",
    summary: "MuJoCo-compatible physics on Apple GPUs. On a Panda peg insertion task, Brazen reached 3.97× the throughput of MuJoCo C on the same M4 Max.",
    links: [{ label: "Code and benchmarks", href: "https://github.com/sunderlabs-ug/brazen" }],
  },
  {
    id: "quadruped",
    name: "Wheeled quadruped",
    summary: "I trained a single control policy to drive and step across smooth and uneven terrain in simulation.",
    links: [{ label: "Simulation replay", href: quadrupedDemo }],
  },
  ...projects.filter(({ id }) => id === "lecture-pilot"),
  {
    id: "ml-field-guide",
    name: "ML Field Guide",
    summary: "I made 64 short, interactive films about machine learning. The first series shows how a language model learns to predict the next token using just the word “banana”.",
    links: [{ label: "Explore the guide", href: "/ml-field-guide" }],
  },
]

const results: { id: Competition["id"]; name: string }[] = [
  { id: "learn2design", name: "Learn2Design" },
  { id: "agenthon", name: "Agenthon" },
  { id: "fusion", name: "Fusion Equilibrium" },
  { id: "eeg", name: "EEG/EMG Foundation · Track 2" },
  { id: "start-hack", name: "QuantCo" },
]

function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`}>
      <h2 id={`${id}-title`} tabIndex={-1} data-anchor-focus>{title}</h2>
      {children}
    </section>
  )
}

function Entry({ id, title, summary, meta, links }: {
  id?: string
  title: string
  summary: string
  meta?: string
  links: readonly WorkLink[]
}) {
  return (
    <article id={id}>
      <h3><a href={links[0].href}>{title}</a></h3>
      <p>{summary}</p>
      <div className="entry-links">
        {meta && <span>{meta}</span>}
        {links.map(({ href, label }) => (
          <a key={href} href={href}>{label}</a>
        ))}
      </div>
    </article>
  )
}

export function EditorialHome({ posts }: { posts: BlogPostMeta[] }) {
  return (
    <div className="academic">
      <section className="academic-intro" aria-labelledby="editorial-title">
        <div>
          <h1 id="editorial-title">{profile.name}</h1>
          <p>I’m a computer science master’s student at the University of Tübingen and a research assistant at the Hector Research Institute.</p>
          <p>I use simulation to optimise gravitational-wave detectors and train robots. I also work on speech models at <a href="https://sunderlabs.com">Sunderlabs</a>.</p>
          <div className="profile-links" id="contact">
            <a href={`mailto:${profile.email}`}>{profile.email}</a>
            {profile.socialLinks.slice(0, 2).map(({ label, href }) => <a key={href} href={href}>{label}</a>)}
            <a href={profile.cv.href}>{profile.cv.label}</a>
          </div>
        </div>
        <Orbit />
      </section>

      <div
        className="academic-pair academic-work"
        style={{ "--work-rows": Math.max(publications.length, selectedProjects.length) } as CSSProperties}
      >
        <Section id="research" title="Research">
          <div id="publications">
            {publications.map(({ title, venue, summary, links }) => (
              <Entry key={title} title={title} meta={venue} summary={summary} links={links} />
            ))}
          </div>
        </Section>
        <Section id="projects" title="Projects">
          {selectedProjects.map(({ id, name, summary, links }) => (
            <Entry key={id} id={id} title={name} summary={summary} links={links} />
          ))}
        </Section>
      </div>

      <Section id="results" title="Competition results">
        <dl>
          {results.map(({ id, name }) => {
            const item = competitions.find((competition) => competition.id === id)!
            const link = item.links[id === "fusion" ? 1 : 0]
            return (
              <div key={id} id={id === "start-hack" ? "quantco" : id}>
                <dt>
                  <a href={link.href}>{name}</a>
                  <span>{item.venue}</span>
                </dt>
                <dd>
                  {id === "fusion" ? item.result : item.result.split(" · ")[0]}
                  {id === "learn2design" && (
                    <a href="https://neurips.cc/virtual/2026/loc/sydney/competition/137689">
                      Oral presentation and poster on gravitational-wave detector design
                    </a>
                  )}
                </dd>
              </div>
            )
          })}
        </dl>
      </Section>

      <div className="academic-pair">
        <Section id="background" title="Background">
          <ul>
            {[experience[0], experience[1], ...leadership, ...education].map(({ organization, organizationHref, role, period }) => (
              <li key={organization}>
                <strong>{role}</strong> · {period}
                <p>{organizationHref ? <a href={organizationHref}>{organization}</a> : organization}</p>
              </li>
            ))}
          </ul>
        </Section>
        <Section id="writing" title="Writing">
          <ul>{posts.slice(0, 3).map((post) => <li key={post.slug}><Link href={`/blog/${post.slug}`}>{post.title}</Link></li>)}</ul>
          <Link href="/blog">All articles →</Link>
        </Section>
      </div>
    </div>
  )
}
