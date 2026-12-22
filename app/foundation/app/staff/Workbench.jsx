import { useEntities } from '@uniweb/sdk'
import RepairList from '../parts/RepairList.jsx'
import Screen from '../parts/Screen.jsx'
import { Message, Unanswered } from '../parts/States.jsx'
import { useChoiceLabels } from '../parts/useChoiceLabels.js'
import { useReplies } from '../parts/useReplies.js'
import { REPAIR, REPLY } from '../types.js'
import { useWords } from '../words.js'

// What is finished stays folded, since the staff come here for what is not.
const FINISHED = ['collected', 'beyond-repair']

/** The staff's home: every repair, by where it stands, with the ones nobody has answered first. */
export default function Workbench() {
  const t = useWords('workbench')
  const repairs = useEntities({ schema: REPAIR, all: true })
  const replies = useReplies()
  const labels = useChoiceLabels(REPLY, 'status')

  if (repairs.status !== 'ready') return <Unanswered read={repairs} />
  if (replies.status !== 'ready') return <Unanswered read={replies} />

  // The ones with no answer yet, then the rest in the order the type gives its choices.
  const groups = [undefined, ...Object.keys(labels)]
    .map((status) => ({
      title: status ? labels[status] : t.unanswered,
      open: !FINISHED.includes(status),
      repairs: repairs.entities.filter(({ uuid }) => replies.to(uuid)[0]?.status === status),
    }))
    .filter((group) => group.repairs.length > 0)

  return (
    <Screen title={t.title}>
      {groups.length === 0 && <Message>{t.none}</Message>}
      {groups.map((group) => (
        <details key={group.title} open={group.open} className="mb-10">
          <summary className="mb-3 cursor-pointer text-xl font-semibold text-heading">
            {group.title} <span className="font-normal text-subtle">({group.repairs.length})</span>
          </summary>
          <RepairList repairs={group.repairs} replies={replies} />
        </details>
      ))}
    </Screen>
  )
}
