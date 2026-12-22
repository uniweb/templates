import { useState } from 'react'
import { button } from '../../components/button.js'
import { Problem } from '../parts/States.jsx'

/** Asks for a code the person was sent, to sign in with or to confirm it is them. */
export default function CodeForm({ label, submit, step, onCode, again }) {
  const [code, setCode] = useState('')

  const send = (event) => {
    event.preventDefault()
    onCode(code.replace(/\s/g, '')).catch(() => {}) // step.error says why, below
  }

  return (
    <form onSubmit={send} className="grid max-w-md justify-items-start gap-4">
      <label className="grid w-full gap-1.5 font-medium text-heading">
        {label}
        <input
          autoFocus
          required
          inputMode="numeric"
          autoComplete="one-time-code"
          className="control text-xl tracking-widest"
          value={code}
          onChange={(e) => setCode(e.target.value)}
        />
      </label>
      <button disabled={step.status === 'working'} className={button.solid}>
        {submit}
      </button>
      {again && (
        <button type="button" onClick={again.onClick} className="cursor-pointer text-link underline">
          {again.label}
        </button>
      )}
      <Problem error={step.error} />
    </form>
  )
}
