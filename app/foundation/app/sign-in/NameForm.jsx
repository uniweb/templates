import { useState } from 'react'
import { useSession } from '@uniweb/sdk'
import { button } from '../../components/button.js'
import { Problem } from '../parts/States.jsx'
import { useStep } from '../parts/useStep.js'
import { useWords } from '../words.js'

/** A member's own name. It is on their account, so no type of the app's holds it. */
export default function NameForm({ autoFocus }) {
  const t = useWords('name')
  const { viewer, setName } = useSession()
  const [name, setTyped] = useState(viewer.account.display_name ?? '')
  const saving = useStep(() => setName(name.trim()))

  const save = (event) => {
    event.preventDefault()
    saving.run()
  }

  return (
    <form onSubmit={save} className="grid max-w-md justify-items-start gap-4">
      <label className="grid w-full gap-1.5 font-medium text-heading">
        {t.label}
        <input
          autoFocus={autoFocus}
          required
          autoComplete="name"
          maxLength={100}
          className="control"
          value={name}
          onChange={(e) => setTyped(e.target.value)}
        />
      </label>
      <div className="flex items-center gap-4">
        <button disabled={saving.status === 'working'} className={button.solid}>
          {t.save}
        </button>
        <span role="status">{saving.status === 'done' && t.saved}</span>
      </div>
      <Problem error={saving.error} />
    </form>
  )
}
