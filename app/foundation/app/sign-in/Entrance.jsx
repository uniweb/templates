import { useMailedLink, useSession } from '@uniweb/sdk'
import { Problem, Waiting } from '../parts/States.jsx'
import { useWords } from '../words.js'
import Door from './Door.jsx'
import FinishSigningIn from './FinishSigningIn.jsx'
import NameForm from './NameForm.jsx'
import SignIn from './SignIn.jsx'

/**
 * Who comes in. A visitor signs in at whatever address of the app they asked for, so once they have
 * they are on the screen they came for. A new member says what to call them first.
 */
export default function Entrance({ title, text, children }) {
  const t = useWords('name')
  const session = useSession()
  const link = useMailedLink()

  if (session.status === 'loading') return <Waiting />
  if (session.error) {
    return (
      <Door title={title} text={text}>
        <Problem error={session.error} onRetry={session.refresh} />
      </Door>
    )
  }
  if (link.step === 'signin' && link.status !== 'done') return <FinishSigningIn link={link} />
  if (session.status === 'anonymous') {
    return (
      <Door title={title} text={text}>
        <SignIn />
      </Door>
    )
  }
  if (!session.viewer.account.display_name) {
    return (
      <Door title={t.ask}>
        <NameForm autoFocus />
      </Door>
    )
  }
  return children
}
