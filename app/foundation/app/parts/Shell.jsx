import { useEffect, useRef } from 'react'
import { SubrouteLink, useSubroute } from '@uniweb/kit'
import { useWords } from '../words.js'

/** What stays while the screens change: the app's menu, whose current screen SubrouteLink marks. */
export default function Shell({ menu, children }) {
  const t = useWords('menu')
  const { path } = useSubroute()
  const screen = useRef(null)
  const shown = useRef(path)

  // Opening another screen moves the focus to it, so a keyboard goes on from there and a screen
  // reader says that the page changed.
  useEffect(() => {
    if (shown.current === path) return
    shown.current = path
    screen.current.focus()
  }, [path])

  return (
    <div className="grid gap-x-14 gap-y-8 lg:grid-cols-[12rem_minmax(0,1fr)]">
      <nav aria-label={t.label} className="-mx-3 flex flex-wrap gap-1 self-start lg:flex-col">
        {Object.entries(menu).map(([to, label]) => (
          <SubrouteLink
            key={to}
            to={to}
            className="rounded-(--control-radius) px-3 py-2 font-medium text-body no-underline hover:text-heading aria-[current=page]:bg-primary-50 aria-[current=page]:text-heading"
          >
            {label}
          </SubrouteLink>
        ))}
      </nav>
      <div ref={screen} tabIndex={-1} className="min-w-0 outline-none">
        {children}
      </div>
    </div>
  )
}
