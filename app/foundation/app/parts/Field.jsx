import { useId } from 'react'
import { useWords } from '../words.js'

/** One field of a form: its label, the control its kind takes, and what is wrong with it. */
export default function Field({ control, value, error, onChange }) {
  const t = useWords('forms')
  const id = useId()
  const about = error ? `${id}-problem` : undefined

  return (
    <div className="grid gap-1.5">
      <label htmlFor={id} className="font-medium text-heading">
        {control.label ?? control.name}
        {!control.required && <span className="font-normal text-subtle"> ({t.optional})</span>}
      </label>
      <Control id={id} aria-invalid={Boolean(error)} aria-describedby={about} control={control} value={value} onChange={onChange} />
      {error && (
        <p id={about} className="text-error">
          {error}
        </p>
      )}
    </div>
  )
}

const INPUT = { date: 'date', int: 'number', decimal: 'number' }

/**
 * The control a field's kind takes. These are the kinds the app's types use, and a few more. The
 * others a type may hold (rich text, a yes or no, a choice from a list) each get a line here when a
 * type first needs one.
 */
function Control({ control, value, onChange, ...rest }) {
  const t = useWords('forms')

  if (control.enum) {
    return (
      <select className="control" value={value ?? ''} onChange={(e) => onChange(e.target.value || undefined)} {...rest}>
        <option value="">{t.choose}</option>
        {control.enum.map((choice) => (
          <option key={choice.value} value={choice.value}>
            {choice.label}
          </option>
        ))}
      </select>
    )
  }
  if (control.type === 'text') {
    return <textarea rows={5} className="control" value={value ?? ''} onChange={(e) => onChange(e.target.value)} {...rest} />
  }
  if (control.type === 'file') {
    return (
      <>
        {typeof value === 'string' && <img src={value} alt={t.currentFile} className="h-28 w-auto rounded-(--control-radius)" />}
        <input type="file" accept={control.accept} className="control" onChange={(e) => onChange(e.target.files[0] ?? value)} {...rest} />
      </>
    )
  }
  return <input type={INPUT[control.type] ?? 'text'} className="control" value={value ?? ''} onChange={(e) => onChange(e.target.value)} {...rest} />
}
