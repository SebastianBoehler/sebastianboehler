import Link from "next/link"
import { ArrowRight, ArrowUpRight, Mail, MapPin } from "lucide-react"
import type { ReactNode } from "react"
import { education, experience, profile } from "@/content/profile"
import { competitions, grants, neuripsCompetitions, projects, publications } from "@/content/work"
import type { Link as WorkLink } from "@/content/work"
import { BrazenFigure } from "@/components/site/BrazenFigure"
import { FusionArtifact, InterferometerArtifact, QuadrupedArtifact, quadrupedDemo } from "@/components/site/WorkArtifacts"
import type { BlogPostMeta } from "@/lib/blog"

const quant = competitions.find((item) => item.id === "start-hack")!
const competitionOrder = ["learn2design", "fusion", "agenthon", "eeg"] as const
const selectedResearch = competitionOrder.map((id) => neuripsCompetitions.find((item) => item.id === id)!)
const competitionNotes = {
  learn2design: "Optimised gravitational-wave detector designs in a differentiable JAX simulator.",
  fusion: "Reconstructed tokamak equilibria from diagnostics using a physics solver for MAST and an ensemble for DIII-D.",
  agenthon: "Forecasted financial outcomes from documents and grounded explanations in exact quotes.",
  eeg: "Decoded cognitive tasks from EEG using an ensemble and label-free session adaptation.",
}

function TextLink({ href, children }: { href: string; children: ReactNode }) {
  return href.startsWith("/") && !href.endsWith(".pdf")
    ? <Link className="academic-link" href={href}>{children} <ArrowRight aria-hidden="true" size={13} /></Link>
    : <a className="academic-link" href={href}>{children} <ArrowUpRight aria-hidden="true" size={13} /></a>
}

function IndexSection({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section className="academic-section" id={id} aria-labelledby={`academic-${id}-title`}>
      <h2 id={`academic-${id}-title`} tabIndex={-1} data-anchor-focus>{title}</h2>
      <div className="academic-section__body">{children}</div>
    </section>
  )
}

function Entry({ id, title, summary, meta, links, children }: { id?: string; title: string; summary?: string; meta?: string; links: readonly WorkLink[]; children?: ReactNode }) {
  return (
    <article id={id} className="academic-entry">
      <h3>{title}</h3>
      {meta && <p className="academic-entry__meta">{meta}</p>}
      {summary && <p>{summary}</p>}
      <div className="academic-entry__links">
        {links.map(({ href, label }) => <TextLink key={href} href={href}>{label}</TextLink>)}
      </div>
      {children}
    </article>
  )
}

function FigureDetails({ label, children }: { label: string; children: ReactNode }) {
  return <details className="academic-figure"><summary>{label}</summary>{children}</details>
}

export function EditorialHome({ posts }: { posts: BlogPostMeta[] }) {
  return (
    <div className="academic">
      <section className="academic-intro" aria-labelledby="editorial-title">
        <h1 id="editorial-title">{profile.name}</h1>
        <p className="academic-intro__line">Machine learning, simulation &amp; scientific computing</p>
        <p className="academic-intro__bio">I’m a computer science M.Sc. student at the University of Tübingen and a research assistant at the Hector Research Institute. My work spans gravitational-wave detector design, robot learning in simulation, and speech models.</p>
        <ul className="academic-contact" aria-label="Contact and profiles">
          <li><a className="academic-contact__email" href={`mailto:${profile.email}`}><Mail size={17} aria-hidden="true" /> Email</a></li>
          {profile.socialLinks.filter(({ label }) => label !== "Hugging Face").reverse().map(({label, href}) => <li key={href}><TextLink href={href}>{label}</TextLink></li>)}
          <li><TextLink href={profile.cv.href}>CV</TextLink></li>
          <li className="academic-contact__extra"><TextLink href="https://x.com/sebastianboehle">X</TextLink></li>
        </ul>
      </section>

      <aside className="academic-event" id="neurips-sydney" aria-labelledby="academic-event-title">
        <MapPin size={19} strokeWidth={1.75} aria-hidden="true" />
        <div><h2 id="academic-event-title">NeurIPS Sydney</h2><p>Learn2Design talk &amp; poster · <time dateTime="2026-12-11">Friday, 11 December</time> · 08:00–10:15 AEDT · ICC Sydney, C4.2</p></div>
        <div className="academic-event__links">
          <TextLink href="https://neurips.cc/virtual/2026/loc/sydney/competition/137689">Workshop programme</TextLink>
          <TextLink href={`mailto:${profile.email}?subject=Meet%20at%20NeurIPS`}>Meet in Sydney</TextLink>
        </div>
      </aside>

      <IndexSection id="publications" title="Publications">
        {publications.map(({ title, venue, links }) => <Entry key={title} title={title} meta={venue} links={links} />)}
      </IndexSection>

      <IndexSection id="research" title="Research">
        {selectedResearch.map((item) => (
          <Entry key={item.id} id={item.id} title={item.name} meta={item.result} summary={competitionNotes[item.id]} links={item.links}>
            {item.id === "learn2design" && <FigureDetails label="View example interferometers"><InterferometerArtifact /></FigureDetails>}
            {item.id === "fusion" && <FigureDetails label="View the equilibrium plot"><FusionArtifact /></FigureDetails>}
          </Entry>
        ))}
        <p className="academic-contact-note">{grants[0]}</p>
      </IndexSection>

      <IndexSection id="projects" title="Projects">
        <Entry id="brazen" title="Brazen" summary="Open-source MuJoCo-compatible physics on Apple GPUs. 3.97× MuJoCo C throughput on Panda peg insertion on the same M4 Max." links={[{ label: "Source and benchmarks", href: "https://github.com/sunderlabs-ug/brazen" }]}>
          <FigureDetails label="View Brazen’s benchmark and setup"><BrazenFigure detail /></FigureDetails>
        </Entry>
        <Entry id="quadruped" title="Wheeled quadruped" summary="One policy for smooth and uneven terrain. The replay shows simulation, not a hardware trial." links={[{ label: "Watch the replay", href: quadrupedDemo }]}>
          <FigureDetails label="View the simulation still"><QuadrupedArtifact /></FigureDetails>
        </Entry>
        <Entry id="quantco" title="QuantCo challenge" meta={quant.result} summary="Our agent priced simulated insurance claims under a 60-second deadline." links={quant.links} />
        {projects.map(({ id, name, summary, links }) => <Entry key={id} id={id} title={name} summary={summary} links={links} />)}
      </IndexSection>

      <IndexSection id="background" title="Experience &amp; education">
        <ol className="academic-timeline">
          {[experience[0], ...education, experience[1], experience[3]].map((item) => (
            <li key={item.organization}><div><strong>{item.role}</strong><span>{item.organization}</span></div><small>{item.period}</small></li>
          ))}
        </ol>
        <TextLink href={profile.cv.href}>Full CV</TextLink>
      </IndexSection>

      <IndexSection id="writing" title="Writing">
        <ul className="academic-writing">{posts.slice(0, 3).map((post) => <li key={post.slug}><TextLink href={`/blog/${post.slug}`}>{post.title}</TextLink></li>)}</ul>
        <TextLink href="/blog">Visit the blog</TextLink>
      </IndexSection>

      <IndexSection id="contact" title="Contact">
        <p className="academic-contact-note">I’m open to research collaborations and internships, including quantitative research.</p>
        <TextLink href={`mailto:${profile.email}`}>{profile.email}</TextLink>
      </IndexSection>
    </div>
  )
}
