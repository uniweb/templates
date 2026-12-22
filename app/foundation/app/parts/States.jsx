import Seam from '../../components/Seam.jsx'
import { button } from '../../components/button.js'
import { useWords } from '../words.js'

/** What shows while something is on its way: the app's file, the session, or an answer. */
export function Waiting() {
  const { waiting } = useWords('states')
  return (
    <div role="status" className="after-a-moment mx-auto grid max-w-28 justify-items-center gap-3 py-24 text-subtle">
      <Seam moving />
      {waiting}
    </div>
  )
}

/** Something to tell the reader where content would be, with what they can do about it. */
export function Message({ children }) {
  return <div className="grid max-w-[52ch] justify-items-start gap-5 py-4 text-lg text-body">{children}</div>
}

/**
 * What a read shows when it has no answer to draw: it is still being asked, there is nothing this
 * person may read, or it failed. A screen returns it before it draws anything of the answer:
 *
 *     if (repair.status !== 'ready') return <Unanswered read={repair} />
 */
export function Unanswered({ read }) {
  const { notYours } = useWords('states')
  if (read.status === 'loading') return <Waiting />
  if (read.status === 'error') return <Problem error={read.error} onRetry={read.refresh} />
  // `absent` is one answer for "not there" and "not yours", so this never says "deleted".
  return <Message>{notYours}</Message>
}

/** What went wrong and what to do about it, or nothing while nothing has. */
export function Problem({ error, onRetry }) {
  const t = useWords('states')
  if (!error) return null
  return (
    <div role="alert" className="grid justify-items-start gap-4 text-error">
      {t[WORDS_FOR[error.reason]] ?? t[WORDS_FOR[error.kind]] ?? t.failed}
      {onRetry && (
        <button type="button" onClick={onRetry} className={button.quiet}>
          {t.retry}
        </button>
      )}
    </div>
  )
}

// Every failure of the SDK is one kind of error, with a `kind`, and a `reason` where the engine gives
// one. Its `detail` is for developers, so it is never shown.
const WORDS_FOR = {
  email_code_wrong: 'wrongCode',
  email_code_expired: 'spentCode',
  email_code_exhausted: 'spentCode',
  'rate-limited': 'tooSoon',
  unavailable: 'offline',
  conflict: 'changedMeanwhile',
  auth: 'signedOut',
}
