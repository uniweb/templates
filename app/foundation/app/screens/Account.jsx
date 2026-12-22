import { useSession } from '@uniweb/sdk'
import { button } from '../../components/button.js'
import Screen from '../parts/Screen.jsx'
import { Problem } from '../parts/States.jsx'
import { useStep } from '../parts/useStep.js'
import NameForm from '../sign-in/NameForm.jsx'
import { fill, useWords } from '../words.js'

export default function Account() {
  const t = useWords('account')
  const { viewer, signOut, adminHref } = useSession()
  const leaving = useStep(signOut)

  return (
    <Screen title={t.title}>
      <NameForm />
      <p className="mt-10 text-body">{fill(t.signedInAs, { email: viewer.account.email })}</p>
      <div className="mt-4 flex flex-wrap gap-3">
        <button type="button" onClick={leaving.run} className={button.quiet}>
          {t.signOut}
        </button>
        {/* The engine's own administration, for whoever it admits: the teams, and who is in them. */}
        {adminHref && (
          <a href={adminHref} className={button.quiet}>
            {t.administration}
          </a>
        )}
      </div>
      <div className="mt-4">
        <Problem error={leaving.error} />
      </div>
    </Screen>
  )
}
