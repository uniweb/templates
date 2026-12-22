import { lazy } from 'react'
import { button } from '../../components/button.js'
import { useWords } from '../words.js'
import { Message } from './States.jsx'

/**
 * A component whose code is fetched the first time it is drawn:
 *
 *     const Workbench = onDemand(() => import('./staff/Workbench.jsx'))
 *
 * Split where the people split. The app is one file, since a visitor who reads the public pages
 * needs none of it, and the staff's screens are others, since no member opens them. Draw it inside a
 * `<Suspense>`, whose fallback shows until the file is there. A file that doesn't arrive, because the
 * reader lost their connection, say, leaves a line that offers to load the page again.
 */
export const onDemand = (load) => lazy(() => load().catch(() => ({ default: DidntArrive })))

function DidntArrive() {
  const t = useWords('states')
  return (
    <Message>
      {t.didntArrive}
      <button type="button" onClick={() => window.location.reload()} className={button.solid}>
        {t.reload}
      </button>
    </Message>
  )
}
