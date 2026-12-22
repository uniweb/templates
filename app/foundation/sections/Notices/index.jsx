import { H2 } from '@uniweb/kit'
import Day from '../../components/Day.jsx'

/**
 * The latest notices, for everyone. The page's query brings them, the staff's from the engine and
 * any the site keeps in records/ together, so this draws records and asks for nothing.
 */
export default function Notices({ content }) {
  const notices = content.data.notices ?? []
  if (!notices.length) return null

  return (
    <div className="mx-auto max-w-(--max-content-width) px-6 py-(--section-padding-y)">
      <H2 text={content.title} className="text-3xl font-bold tracking-tight text-heading sm:text-4xl" />
      <ul className="mt-8 list-none divide-y divide-border p-0">
        {notices.map(({ title, date, message }) => (
          <li key={`${date} ${title}`} className="grid gap-x-10 gap-y-1 py-6 md:grid-cols-[12rem_1fr]">
            <Day value={date} className="text-subtle" />
            <div className="max-w-[62ch]">
              <h3 className="text-xl font-semibold text-heading">{title}</h3>
              <p className="mt-1 whitespace-pre-line text-body">{message}</p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}
