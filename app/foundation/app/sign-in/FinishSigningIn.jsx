import { button } from '../../components/button.js'
import { useWords } from '../words.js'
import Door from './Door.jsx'

/**
 * For whoever followed the link in the mail instead of typing its code. It waits for their click: a
 * mail scanner that opened the link would otherwise have used it up before they did.
 */
export default function FinishSigningIn({ link }) {
  const t = useWords('signIn')

  if (link.status === 'error') {
    return (
      <Door title={t.linkSpent}>
        <button type="button" onClick={link.dismiss} className={button.solid}>
          {t.sendCode}
        </button>
      </Door>
    )
  }
  return (
    <Door title={t.linkTitle}>
      <button type="button" disabled={link.status === 'working'} onClick={() => link.confirm().catch(() => {})} className={button.solid}>
        {t.linkConfirm}
      </button>
    </Door>
  )
}
