import { useState } from 'react'
import EntityForm from '../parts/EntityForm.jsx'
import { REPLY } from '../types.js'
import { useWords } from '../words.js'

/** Answers a repair. Which repair it is about is known, so the form doesn't ask. */
export default function ReplyForm({ repair }) {
  const t = useWords('workbench')
  // Each reply is an entry of its own, so the form starts afresh once one is sent.
  const [sent, setSent] = useState(0)

  return (
    <section className="mt-12 max-w-xl border-t border-border pt-8">
      <h2 className="mb-5 text-xl font-semibold text-heading">{t.reply}</h2>
      <EntityForm key={sent} schema={REPLY} given={{ 'brief.repair': repair }} submit={t.send} onSaved={() => setSent(sent + 1)} />
    </section>
  )
}
