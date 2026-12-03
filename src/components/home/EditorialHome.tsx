import Link from "next/link"
import { ArrowRight, ArrowUpRight, Mail, MapPin } from "lucide-react"
import type { ReactNode } from "react"
import { education, experience, profile } from "@/content/profile"
import { competitions, publications } from "@/content/work"
import type { BlogPostMeta } from "@/lib/blog"

const learn = competitions.find((item) => item.id === "learn2design")!
const fusion = competitions.find((item) => item.id === "fusion")!
const quant = competitions.find((item) => item.id === "start-hack")!
const paper = publications[0]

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

function Entry({ title, summary, children }: { title: string; summary: string; children: ReactNode }) {
  return <article className="academic-entry"><h3>{title}</h3><p>{summary}</p><div className="academic-entry__links">{children}</div></article>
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
        <div><h2 id="academic-event-title">NeurIPS Sydney</h2><p>Learn2Design talk &amp; poster · <time dateTime="2026-12-11">Friday, 11 December</time> · ICC Sydney, C4.2</p></div>
        <div className="academic-event__links">
          <TextLink href="/neurips#neurips-sydney">Talk details</TextLink>
          <TextLink href={`mailto:${profile.email}?subject=Meet%20at%20NeurIPS`}>Meet in Sydney</TextLink>
        </div>
      </aside>

      <IndexSection id="research" title="Selected research">
        <Entry title="Gravitational-wave detector design" summary="13th of 110 in the final round of NeurIPS Learn2Design. Optimised interferometer designs in a differentiable simulator.">
          <TextLink href="/research#learn2design">Learn2Design</TextLink>
          <TextLink href={learn.links[0].href}>Official leaderboard</TextLink>
        </Entry>
        <Entry title="Magnetic equilibria in fusion plasmas" summary="11th in cross-machine generalisation at NeurIPS. Reconstructed tokamak equilibria from diagnostics using a physics solver.">
          <TextLink href="/research#fusion">Method &amp; figure</TextLink>
          <TextLink href={fusion.links[1].href}>Results</TextLink>
        </Entry>
        <Entry title={paper.title} summary={paper.venue}>
          <TextLink href={paper.links[0].href}>Read the paper</TextLink>
          <TextLink href="/research">All research</TextLink>
        </Entry>
      </IndexSection>

      <IndexSection id="projects" title="Selected projects">
        <Entry title="Brazen" summary="Open-source MuJoCo-compatible physics on Apple GPUs. 3.97× MuJoCo C throughput on Panda peg insertion on the same M4 Max.">
          <TextLink href="/projects#brazen">Benchmark &amp; setup</TextLink>
          <TextLink href="https://github.com/sunderlabs-ug/brazen">GitHub</TextLink>
        </Entry>
        <Entry title="QuantCo challenge" summary="1st of 12 teams at START Hack Munich. Our agent priced simulated insurance claims under a 60-second deadline.">
          <TextLink href="/projects#quantco">Project details</TextLink>
          <TextLink href={quant.links[0].href}>Code &amp; report</TextLink>
        </Entry>
        <Entry title="Robot learning in simulation" summary="A single policy for wheeled locomotion on smooth and uneven ground. The replay shows simulation, not a hardware trial.">
          <TextLink href="/projects#quadruped">Replay &amp; details</TextLink>
          <TextLink href="/projects">All projects</TextLink>
        </Entry>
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
        <TextLink href="/blog">All posts</TextLink>
      </IndexSection>

      <IndexSection id="contact" title="Contact">
        <p className="academic-contact-note">I’m open to research collaborations and internships, including quantitative research.</p>
        <TextLink href={`mailto:${profile.email}`}>{profile.email}</TextLink>
      </IndexSection>
    </div>
  )
}
