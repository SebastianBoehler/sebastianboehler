import Link from "next/link"
import { ArrowDown, ArrowLeft, ArrowUpRight } from "lucide-react"
import type { Link as Source } from "@/content/work"

export function PageCover({ section, title, description, children }: {
  section?: string; title: string; description: string; children?: React.ReactNode
}) {
  return (
    <header className="folio-cover">
      <div className="folio-shell folio-cover__inner">
        {section && <p className="folio-index">{section}</p>}
        <div className="folio-cover__main">
          <h1>{title}</h1>
          <p>{description}</p>
          {children}
        </div>
      </div>
    </header>
  )
}

export function SourceLinks({ links }: { links: readonly Source[] }) {
  return <ul className="folio-links">{links.map(({ href, label }) => (
    <li key={href}><a className="folio-link" href={href}>{label}<ArrowUpRight size={15} aria-hidden="true" /></a></li>
  ))}</ul>
}

export function FolioJump({ href, children }: { href: string; children: React.ReactNode }) {
  return <a className="folio-link folio-jump" href={href}>{children}<ArrowDown size={16} aria-hidden="true" /></a>
}

export function FolioBack({ href, children }: { href: string; children: React.ReactNode }) {
  return <Link className="folio-link" href={href}><ArrowLeft size={16} aria-hidden="true" />{children}</Link>
}

export function SectionTitle({ id, index, children }: { id: string; index: string; children: React.ReactNode }) {
  return <header className="folio-section-title"><span className="folio-index">{index}</span><h2 id={id}>{children}</h2></header>
}
