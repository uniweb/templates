import { useWebsite } from '@uniweb/kit'

/**
 * A date as the reader's language writes it. A plain date, such as `2026-01-10`, is that day
 * wherever it is read; a moment, such as when an entry was made, is its day where the reader is.
 */
export default function Day({ value, className }) {
  const { website } = useWebsite()
  const isPlainDate = value.length === 10
  const format = new Intl.DateTimeFormat(website.getActiveLocale(), {
    dateStyle: 'long',
    ...(isPlainDate && { timeZone: 'UTC' }),
  })
  return (
    <time dateTime={value} className={className}>
      {format.format(new Date(value))}
    </time>
  )
}
