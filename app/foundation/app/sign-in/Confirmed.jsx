import { mayDo, useElevation, useSession } from '@uniweb/sdk'
import { button } from '../../components/button.js'
import { Message, Problem } from '../parts/States.jsx'
import { fill, useWords } from '../words.js'
import CodeForm from './CodeForm.jsx'
import Providers from './Providers.jsx'

/**
 * Its children, for whoever may do this to an entry. Some may only once they confirm it is them, as
 * the staff do before they change what a colleague wrote. They are asked here, where it is needed,
 * and once they have, the engine answers for every entry again and the children show.
 */
export default function Confirmed({ entry, to = 'edit', children }) {
  const { notYours } = useWords('states')
  const may = mayDo(entry, to)
  if (may === 'now') return children
  if (may === 'once-elevated') return <ConfirmItsYou />
  return <Message>{notYours}</Message>
}

function ConfirmItsYou() {
  const t = useWords('confirm')
  const { viewer } = useSession()
  const elevation = useElevation()

  const sendCode = () => elevation.requestCode().catch(() => {}) // elevation.error says why, below

  if (elevation.codeSent) {
    return (
      <CodeForm
        label={fill(t.codeSent, { email: viewer.account.email })}
        submit={t.confirm}
        step={elevation}
        onCode={(code) => elevation.elevateWithCode({ code })}
        again={{ label: t.startAgain, onClick: sendCode }}
      />
    )
  }
  return (
    <div className="grid max-w-md justify-items-start gap-4">
      <p className="text-body">{t.why}</p>
      {elevation.ways.emailCode ? (
        <button type="button" onClick={sendCode} className={button.solid}>
          {t.sendCode}
        </button>
      ) : (
        <Providers label={t.withProvider} onChoose={elevation.withProvider} />
      )}
      <Problem error={elevation.error} />
    </div>
  )
}
