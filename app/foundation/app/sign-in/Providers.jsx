import { useSignInOptions } from '@uniweb/sdk'
import { button } from '../../components/button.js'
import { fill } from '../words.js'

const NAMES = { google: 'Google', microsoft: 'Microsoft' }

/** A button for each provider the site's owner turned on, or nothing where they turned on none. */
export default function Providers({ label, onChoose }) {
  const { options } = useSignInOptions()
  return options?.providers.map((id) => (
    <button key={id} type="button" onClick={() => onChoose(id)} className={button.quiet}>
      {fill(label, { provider: NAMES[id] ?? id })}
    </button>
  ))
}
