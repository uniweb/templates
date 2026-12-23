import { Suspense } from 'react'
import { isBackendEnabled } from '@uniweb/kit'
import Door from '../../app/sign-in/Door.jsx'
import { onDemand } from '../../app/parts/onDemand.jsx'
import { Waiting } from '../../app/parts/States.jsx'
import { WordsProvider } from '../../app/words.js'
import { LABELS } from './labels.js'

// The app's code is a file of its own, fetched when someone opens this page. The site's other pages
// never carry it.
const App = onDemand(() => import('../../app/App.jsx'))

/**
 * The site's signed-in part, as an author sees it: one section, of type `App`, with a title, a text
 * and the words its screens use. This reads them, hands them to the app as ordinary props, and gives
 * it the room it has on the page. Everything behind it is plain React that knows nothing of sections.
 */
export default function AppSection({ content }) {
  const { title, paragraphs, data } = content

  // A group of words the page rewrites or translates wins over the ones that come with the app.
  const words = Object.fromEntries(
    Object.entries(LABELS).map(([group, labels]) => [group, { ...labels, ...data[group] }]),
  )

  return (
    <div className="mx-auto max-w-(--max-content-width) px-6 py-10 lg:py-16">
      {isBackendEnabled() ? (
        <WordsProvider value={words}>
          <Suspense fallback={<Waiting />}>
            <App title={title} text={paragraphs} />
          </Suspense>
        </WordsProvider>
      ) : (
        // With no Application Engine nobody can sign in, and the page says so below what its author
        // wrote. `uniweb engine setup` gives a project its engine.
        <Door title={title} text={paragraphs}>
          <p className="text-subtle">{words.signIn.notOpen}</p>
        </Door>
      )}
    </div>
  )
}
