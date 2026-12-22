import { useMemo } from 'react'
import { useDefinition } from '@uniweb/sdk'

/**
 * What the choices of a field are called, by their values: `{ ready: 'Ready to collect', … }`. The
 * words are the type's own, in the page's language, so a choice is worded in one place.
 */
export function useChoiceLabels(schema, field) {
  const { sections } = useDefinition({ schema })
  return useMemo(() => {
    const choices = sections.flatMap((section) => section.fields).find(({ key }) => key === field)?.enum ?? []
    return Object.fromEntries(choices.map(({ value, label }) => [value, label]))
  }, [sections, field])
}
