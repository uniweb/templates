import { SubrouteLink } from '@uniweb/kit'
import { useEntities } from '@uniweb/sdk'
import { button } from '../../components/button.js'
import Day from '../../components/Day.jsx'
import Screen from '../parts/Screen.jsx'
import { Message, Unanswered } from '../parts/States.jsx'
import { NOTICE } from '../types.js'
import { useWords } from '../words.js'

/** The notices the staff write for everyone. The home page shows the latest that aren't taken down. */
export default function Notices() {
  const t = useWords('notices')
  const notices = useEntities({ schema: NOTICE, all: true })
  if (notices.status !== 'ready') return <Unanswered read={notices} />

  return (
    <Screen
      title={t.title}
      action={
        <SubrouteLink to="/notices/new" className={button.solid}>
          {t.write}
        </SubrouteLink>
      }
    >
      {notices.entities.length === 0 && <Message>{t.none}</Message>}
      <ul className="list-none divide-y divide-border p-0">
        {notices.entities.map(({ uuid, brief, disabled }) => (
          <li key={uuid}>
            <SubrouteLink to={`/notices/${uuid}`} className="group block py-5 text-body no-underline">
              <span className="block text-lg font-semibold text-heading group-hover:text-link">{brief.title}</span>
              <Day value={brief.date} />
              {disabled && `, ${t.down}`}
            </SubrouteLink>
          </li>
        ))}
      </ul>
    </Screen>
  )
}
