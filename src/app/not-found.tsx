import { FolioBack, PageCover } from "@/components/site/PageCover"

export default function NotFound() {
  return (
    <PageCover section="404" title="Page not found" description="This page may have moved, or the address might be incomplete.">
      <FolioBack href="/">Back to the portfolio</FolioBack>
    </PageCover>
  )
}
