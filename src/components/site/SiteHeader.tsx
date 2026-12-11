"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Menu, X } from "lucide-react"
import { useEffect, useRef, useState } from "react"
import type { MouseEventHandler, RefObject } from "react"
import { profile } from "@/content/profile"
import { ThemeToggle } from "./ThemeToggle"

const navigation = [
  { label: "Research", href: "/#research" },
  { label: "Projects", href: "/#projects" },
  { label: "Results", href: "/#results" },
  { label: "Blog", href: "/blog" },
  { label: "CV", href: profile.cv.href },
] as const

// Static files such as the CV PDF bypass the client router.
function NavLink({ href, ...props }: { href: string; className: string; onClick?: MouseEventHandler<HTMLAnchorElement>; "aria-current"?: "page" | "location"; children: string }) {
  return href.endsWith(".pdf") ? <a href={href} {...props} /> : <Link href={href} {...props} />
}

type HashNavigationBrowser = {
  location: Pick<Location, "hash" | "href">
  document: Pick<Document, "getElementById">
  requestAnimationFrame: Window["requestAnimationFrame"]
}

export function handleMobileLinkSelection(
  event: { currentTarget: Pick<HTMLAnchorElement, "href">; preventDefault: () => void },
  closeMenu: () => void,
  browser: HashNavigationBrowser = window,
) {
  closeMenu()

  const current = new URL(browser.location.href)
  const destination = new URL(event.currentTarget.href, current)
  if (!destination.hash
    || destination.origin !== current.origin
    || destination.pathname !== current.pathname
    || destination.search !== current.search) return

  let anchorId: string
  try {
    anchorId = decodeURIComponent(destination.hash.slice(1))
  } catch {
    return
  }

  const anchor = browser.document.getElementById(anchorId)
  const focusTarget = anchor?.querySelector<HTMLElement>("[data-anchor-focus]") ?? anchor
  if (!anchor || !focusTarget) return

  event.preventDefault()
  browser.location.hash = destination.hash
  browser.requestAnimationFrame(() => {
    anchor.scrollIntoView()
    focusTarget.focus({ preventScroll: true })
  })
}

export function MobileMenuButton({
  isOpen,
  onToggle,
  buttonRef,
}: {
  isOpen: boolean
  onToggle: () => void
  buttonRef: RefObject<HTMLButtonElement>
}) {
  return (
    <button
      ref={buttonRef}
      type="button"
      className="site-header__menu-button"
      aria-label={isOpen ? "Close menu" : "Open menu"}
      aria-controls="mobile-navigation"
      aria-expanded={isOpen}
      onClick={onToggle}
    >
      {isOpen ? (
        <X aria-hidden="true" size={21} strokeWidth={1.8} />
      ) : (
        <Menu aria-hidden="true" size={21} strokeWidth={1.8} />
      )}
    </button>
  )
}

function currentPage(path: string, href: string) {
  return path === href ? "page" : path.startsWith(href + "/") ? "location" : undefined
}

export function MobileNavigation({ onSelect, path = "" }: { onSelect: MouseEventHandler<HTMLAnchorElement>; path?: string }) {
  return (
    <nav id="mobile-navigation" className="site-header__mobile-nav" aria-label="Mobile navigation">
      {navigation.map((item) => (
        <NavLink key={item.label} className="site-header__mobile-link" href={item.href} onClick={onSelect} aria-current={currentPage(path, item.href)}>
          {item.label}
        </NavLink>
      ))}
      <a className="site-header__mobile-link" href={`mailto:${profile.email}`} onClick={onSelect}>
        Email
      </a>
    </nav>
  )
}

export function SiteHeader() {
  const path = usePathname() ?? ""
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const menuButtonRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!isMenuOpen) return

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsMenuOpen(false)
        menuButtonRef.current?.focus()
      }
    }

    document.addEventListener("keydown", handleKeyDown)
    return () => document.removeEventListener("keydown", handleKeyDown)
  }, [isMenuOpen])

  const closeMenu = () => setIsMenuOpen(false)
  const handleMobileSelection: MouseEventHandler<HTMLAnchorElement> = (event) => {
    handleMobileLinkSelection(event, closeMenu)
  }

  return (
    <header className="site-header">
      <div className="site-header__inner">
        <Link className="site-header__brand" href="/" aria-current={path === "/" ? "page" : undefined}>
          {path === "/" ? <abbr title={profile.name}>SB</abbr> : profile.name}
        </Link>

        <div className="site-header__controls">
          <nav className="site-header__desktop-nav" aria-label="Primary navigation">
            {navigation.map((item) => (
              <NavLink key={item.label} className="site-header__nav-link" href={item.href} aria-current={currentPage(path, item.href)}>
                {item.label}
              </NavLink>
            ))}
          </nav>

          <ThemeToggle />
          <MobileMenuButton
            isOpen={isMenuOpen}
            onToggle={() => setIsMenuOpen((isOpen) => !isOpen)}
            buttonRef={menuButtonRef}
          />
        </div>
      </div>

      {isMenuOpen && <MobileNavigation onSelect={handleMobileSelection} path={path} />}
    </header>
  )
}
