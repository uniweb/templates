import { useEffect } from 'react'
import { isBackendEnabled, Link, resolveRoute, Span, useRouting, useWebsite } from '@uniweb/kit'
import { readMailedLink } from '@uniweb/sdk'
import { button } from '../../components/button.js'

/**
 * The site's name, its pages, and the door to the app: the link the author writes on its own, below
 * the list. A site with no engine has no app to open, so it shows no door.
 */
export default function Header({ content }) {
  const { title, lists, links } = content
  const pages = (lists[0] ?? []).flatMap((item) => item.links[0] ?? [])
  const door = isBackendEnabled() ? links[0] : null
  usePassMailedLinksTo(door?.href)

  return (
    <div className="mx-auto flex min-h-(--header-height) max-w-(--max-content-width) items-center gap-4 px-6 py-3 sm:gap-8">
      <Link href="/" className="mr-auto font-bold leading-tight text-heading no-underline sm:text-lg">
        <Span text={title} />
      </Link>
      <nav className="flex items-center gap-4 sm:gap-8">
        {pages.map(({ href, label }) => (
          <Link key={href} href={href} className="font-medium text-body no-underline hover:text-link">
            {label}
          </Link>
        ))}
        {door && (
          <Link href={door.href} className={button.solid}>
            {door.label}
          </Link>
        )}
      </nav>
    </div>
  )
}

/**
 * The engine's mails link to the site's home page, with a token in the address: a link to sign in
 * with, say. The app is what finishes it, so whoever follows one goes on to the app, token and all.
 * They land on the screen they asked for the link on, or on the app's first one when they asked in
 * another browser.
 */
function usePassMailedLinksTo(app) {
  const { website } = useWebsite()
  const { useLocation, useNavigate } = useRouting()
  const { pathname, search } = useLocation()
  const navigate = useNavigate()

  useEffect(() => {
    const link = readMailedLink(search)
    if (!app || !link) return
    const route = resolveRoute(app, website)
    const isInApp = (address) => `${address.split('?')[0]}/`.startsWith(`${route}/`)
    if (isInApp(pathname)) return
    const to = link.from && isInApp(link.from) ? link.from : route
    navigate(to + (to.includes('?') ? '&' : '?') + search.slice(1), { replace: true })
  }, [app, website, pathname, search, navigate])
}

Header.as = 'header'
