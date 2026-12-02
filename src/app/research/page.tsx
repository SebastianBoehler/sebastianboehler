import type { Metadata } from "next"
import Image from "next/image"
import { InterferometerArtifact } from "@/components/site/WorkArtifacts"
import { FolioJump, PageCover, SectionTitle, SourceLinks } from "@/components/site/PageCover"
import { neuripsCompetitions, publications, grants } from "@/content/work"

const description = "Research in scientific machine learning and speech, with publications, competition results, and methods."
export const metadata: Metadata = {
  title: "Research", description, alternates: { canonical: "/research" },
  openGraph: { title: "Research · Sebastian Böhler", description, url: "/research" },
}

export default function ResearchPage() {
  const learn = neuripsCompetitions.find((item) => item.id === "learn2design")!
  const fusion = neuripsCompetitions.find((item) => item.id === "fusion")!
  const figure = fusion.figure!
  return (
    <>
      <PageCover section="Portfolio / Research" title="Research" description="Scientific machine learning, simulation and speech. Papers, competition results and the methods behind them.">
        <FolioJump href="#publications">Publications</FolioJump>
      </PageCover>
      <div className="folio-shell">
        <section className="folio-section" id="publications" aria-labelledby="publications-heading">
          <SectionTitle id="publications-heading" index="01 / Papers">Publications</SectionTitle>
          {publications.map(({ title, venue, year, links }) => (
            <article className="folio-row" key={title}>
              <p className="folio-index">{year}</p>
              <div><h3>{title}</h3><p>{venue}</p><SourceLinks links={links} /></div>
            </article>
          ))}
        </section>
        <section className="folio-section" aria-labelledby="competition-results">
          <SectionTitle id="competition-results" index="02 / Results">Competition research</SectionTitle>
          <article className="folio-exhibit" id={learn.id}>
            <div className="folio-exhibit__copy">
              <p className="folio-index">{learn.venue}</p>
              <h3 className="folio-display">{learn.name}</h3>
              <p className="folio-placement">{learn.result}</p><p>{learn.summary}</p><SourceLinks links={learn.links} />
            </div>
            <InterferometerArtifact />
          </article>
          {neuripsCompetitions.filter((item) => item.id !== "fusion" && item.id !== "learn2design").map(({ id, name, venue, result, summary, links }) => (
            <article className="folio-row" key={id} id={id}>
              <p className="folio-index">{venue}</p>
              <div><h3>{name}</h3><p className="folio-placement">{result}</p><p>{summary}</p><SourceLinks links={links} /></div>
            </article>
          ))}
          <article className="folio-exhibit" id={fusion.id}>
            <div className="folio-exhibit__copy">
              <p className="folio-index">{fusion.venue}</p>
              <h3 className="folio-display">{fusion.name}</h3>
              <p className="folio-placement">{fusion.result}</p><p>{fusion.summary}</p><SourceLinks links={fusion.links} />
            </div>
            <figure className="folio-media">
              <Image src={figure.src} alt={figure.alt} width={figure.width} height={figure.height} sizes="(max-width: 46rem) 91vw, 490px" />
              <figcaption>{figure.caption}</figcaption>
            </figure>
          </article>
        </section>
        <section className="folio-section folio-dispatch">
          <div><h2>Research support</h2>{grants.map((grant) => <p key={grant}>{grant}</p>)}</div>
        </section>
      </div>
    </>
  )
}
