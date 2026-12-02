import type { Metadata } from "next"
import { QuadrupedArtifact, quadrupedDemo } from "@/components/site/WorkArtifacts"
import { BrazenFigure } from "@/components/site/BrazenFigure"
import { FolioJump, PageCover, SectionTitle, SourceLinks } from "@/components/site/PageCover"
import { competitions, projects } from "@/content/work"

const description = "Simulation, robotics, speech and applied agents. Project status, results and source links."
export const metadata: Metadata = {
  title: "Projects", description, alternates: { canonical: "/projects" },
  openGraph: { title: "Projects · Sebastian Böhler", description, url: "/projects" },
}

const quant = competitions.find((item) => item.id === "start-hack")!

export default function ProjectsPage() {
  return (
    <>
      <PageCover section="Portfolio / Projects" title="Projects" description="Simulators, systems and agents I’ve built, with the measurements and links that explain them.">
        <FolioJump href="#brazen">Featured project</FolioJump>
      </PageCover>
      <div className="folio-shell">
        <section className="folio-section" id="brazen" aria-labelledby="brazen-title">
          <div className="folio-exhibit">
            <div className="folio-exhibit__copy">
              <p className="folio-index">Open source · Simulation</p>
              <h2 id="brazen-title">Brazen</h2>
              <p>MuJoCo-compatible physics on Apple GPUs, for running thousands of robotics environments in parallel on a Mac.</p>
              <p className="folio-placement">3.97× MuJoCo C throughput on Panda peg insertion.</p>
              <p>1.855M vs. 0.467M physics steps per second at 16,384 environments. Both measured on the same M4 Max, with 14 CPU threads for MuJoCo C.</p>
              <SourceLinks links={[{ label: "Source and benchmarks", href: "https://github.com/sunderlabs-ug/brazen" }]} />
            </div>
            <BrazenFigure detail priority />
          </div>
          <div className="folio-exhibit" id="quadruped">
            <div className="folio-exhibit__copy">
              <p className="folio-index">Sunderlabs · Robot learning</p>
              <h2>Wheeled quadruped</h2>
              <p>One learned policy for rolling across smooth ground and stepping over uneven terrain. The replay shows a simulation, not a hardware trial.</p>
              <SourceLinks links={[{ label: "Watch the replay and see the results", href: quadrupedDemo }]} />
            </div>
            <QuadrupedArtifact />
          </div>
        </section>

        <section className="folio-section" aria-labelledby="project-index-title">
          <SectionTitle id="project-index-title" index="Project index">Current and past work</SectionTitle>
          {projects.map(({ id, name, context, status, summary, links }) => (
            <article id={id} className="folio-row" key={id}>
              <p className="folio-index">{context}</p>
              <div><h3>{name}</h3><p>{summary}</p><p className="folio-placement">{status}</p><SourceLinks links={links} /></div>
            </article>
          ))}
          <article className="folio-row" id="quantco">
            <p className="folio-index">{quant.venue}</p>
            <div><h3>{quant.name}</h3><p className="folio-placement">{quant.result}</p><p>{quant.summary}</p><SourceLinks links={quant.links} /></div>
          </article>
        </section>
      </div>
    </>
  )
}
