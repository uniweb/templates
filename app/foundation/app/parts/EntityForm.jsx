import { useFormValues, valueAt } from '@uniweb/kit'
import { useEntityForm } from '@uniweb/sdk'
import { button } from '../../components/button.js'
import { fill, useWords } from '../words.js'
import Field from './Field.jsx'
import { Problem, Unanswered } from './States.jsx'

/**
 * The form for an entry, made from its type: a field added to the schema is a field here, with its
 * label, its choices and its rules. With a `uuid` it changes that entry, and with none it makes a
 * new one, once, however often it is sent.
 *
 * @param {object} props
 * @param {string} props.schema - the entry's type
 * @param {string} [props.uuid]
 * @param {object} [props.given] - what the screen knows and the person isn't asked, by field:
 *   `{ 'brief.repair': uuid }`
 * @param {string} props.submit - what the button says
 * @param {(saved: object|null) => void} props.onSaved
 */
export default function EntityForm({ schema, uuid, given, submit, onSaved }) {
  const entry = useEntityForm({ schema, uuid })
  if (!entry.form) return <Unanswered read={entry} />
  // Another entry is another form: nothing typed for one is kept for the next.
  return <Fields key={uuid} entry={entry} given={given} submit={submit} onSaved={onSaved} />
}

function Fields({ entry, given = {}, submit, onSaved }) {
  const t = useWords('forms')
  const { controls, values, setValue } = useFormValues(entry.form)
  const asked = controls.filter((control) => !control.isGroup && !(control.path in given))

  const save = async (event) => {
    event.preventDefault()
    const whole = Object.entries(given).reduce(withValue, values)
    try {
      onSaved(await entry.save(whole))
    } catch {
      // entry.errors holds each field's problem, and entry.error the engine's own refusal
    }
  }

  // Only what no field already says.
  const problem = Object.keys(entry.errors).length === 0 && entry.error

  return (
    <form noValidate onSubmit={save} className="grid max-w-xl gap-6">
      {asked.map((control) => (
        <Field
          key={control.path}
          control={control}
          value={valueAt(values, control.path)}
          error={wordsOf(entry.errors[control.path], t)}
          onChange={(value) => setValue(control.path, value)}
        />
      ))}
      <button disabled={entry.status === 'working'} className={`${button.solid} justify-self-start`}>
        {submit}
      </button>
      <Problem error={problem} />
    </form>
  )
}

/** The form's values with one more, at a path such as `brief.repair`. */
function withValue(values, [path, value]) {
  const [section, field] = path.split('.')
  return { ...values, [section]: { ...values[section], [field]: value } }
}

/** What a field broke, in words. The rule is the type's, and the engine holds it on every write. */
function wordsOf(problem, t) {
  if (!problem) return null
  if (problem.rule === 'required') return t.required
  if (problem.rule === 'max_length') return fill(t.tooLong, { max: problem.max_length })
  return t.wrong
}
