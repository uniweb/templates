import { SubrouteLink } from '@uniweb/kit'
import { useEntities } from '@uniweb/sdk'
import { button } from '../../components/button.js'
import RepairList from '../parts/RepairList.jsx'
import Screen from '../parts/Screen.jsx'
import { Message, Unanswered } from '../parts/States.jsx'
import { useReplies } from '../parts/useReplies.js'
import { REPAIR } from '../types.js'
import { useWords } from '../words.js'

/** A member's home: what they sent in, and where each stands. */
export default function Repairs() {
  const t = useWords('repairs')
  const repairs = useEntities({ schema: REPAIR, scope: 'mine', all: true })
  const replies = useReplies()

  const send = (
    <SubrouteLink to="/new" className={button.solid}>
      {t.send}
    </SubrouteLink>
  )

  if (repairs.status !== 'ready') return <Unanswered read={repairs} />
  if (repairs.entities.length === 0) {
    return (
      <Screen title={t.title}>
        <Message>
          {t.none}
          {send}
        </Message>
      </Screen>
    )
  }
  if (replies.status !== 'ready') return <Unanswered read={replies} />

  return (
    <Screen title={t.title} action={send}>
      <RepairList repairs={repairs.entities} replies={replies} />
    </Screen>
  )
}
