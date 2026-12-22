import { useState } from 'react'
import { useEmailSignIn, useSignIn, useSignInOptions } from '@uniweb/sdk'
import { button } from '../../components/button.js'
import { Problem } from '../parts/States.jsx'
import { fill, useWords } from '../words.js'
import CodeForm from './CodeForm.jsx'
import Providers from './Providers.jsx'

/**
 * Signing in, by the ways the site's owner offers: a code mailed to the person's address, which makes
 * a new member's account too, and each provider the owner turned on. The engine takes passwords as
 * well, for an app that wants them: useSignIn, useSignUp and usePasswordReset, in @uniweb/sdk.
 */
export default function SignIn() {
  // Starting again is a sign-in of its own: a new key drops what the last one held.
  const [attempt, setAttempt] = useState(0)
  return <Attempt key={attempt} onStartAgain={() => setAttempt(attempt + 1)} />
}

function Attempt({ onStartAgain }) {
  const t = useWords('signIn')
  const { options } = useSignInOptions()
  const { withProvider, returned } = useSignIn()
  const byCode = useEmailSignIn()
  const [email, setEmail] = useState('')

  if (byCode.challenge) {
    return <CodeForm label={t.secondFactor} submit={t.confirm} step={byCode} onCode={byCode.completeChallenge} />
  }
  if (byCode.codeSent) {
    return (
      <CodeForm
        label={fill(t.codeSent, { email })}
        submit={t.confirm}
        step={byCode}
        onCode={byCode.confirmCode}
        again={{ label: t.startAgain, onClick: onStartAgain }}
      />
    )
  }

  const requestCode = (event) => {
    event.preventDefault()
    byCode.requestCode({ email }).catch(() => {}) // byCode.error says why, below
  }

  return (
    <div className="grid justify-items-start gap-4">
      {(!options || options.email_code) && (
        <form onSubmit={requestCode} className="grid w-full justify-items-start gap-4">
          <label className="grid w-full gap-1.5 font-medium text-heading">
            {t.email}
            <input type="email" required autoComplete="email" className="control" value={email} onChange={(e) => setEmail(e.target.value)} />
          </label>
          <button disabled={byCode.status === 'working'} className={button.solid}>
            {t.sendCode}
          </button>
        </form>
      )}
      <Providers label={t.withProvider} onChoose={withProvider} />
      {returned?.outcome === 'link' && <p className="text-body">{t.otherWay}</p>}
      <Problem error={byCode.error} />
    </div>
  )
}
