import { useState } from 'react'
import { useSubroute } from '@uniweb/kit'
import { deleteEntity, mayDo, useEntity } from '@uniweb/sdk'
import { button } from '../../components/button.js'
import Day from '../../components/Day.jsx'
import EntityForm from '../parts/EntityForm.jsx'
import Progress from '../parts/Progress.jsx'
import Screen from '../parts/Screen.jsx'
import { Problem, Unanswered } from '../parts/States.jsx'
import { useChoiceLabels } from '../parts/useChoiceLabels.js'
import { useReplies } from '../parts/useReplies.js'
import { useStep } from '../parts/useStep.js'
import ReplyForm from '../staff/ReplyForm.jsx'
import Sender from '../staff/Sender.jsx'
import { REPAIR, REPLY } from '../types.js'
import { useWords } from '../words.js'

/**
 * One repair and what was said about it, at one address for everyone who may read it: the member who
 * sent it in, and the staff, who answer it here.
 */
export default function Repair({ id, staff }) {
  const t = useWords('repair')
  const repair = useEntity({ schema: REPAIR, uuid: id })
  const replies = useReplies(id)
  const kinds = useChoiceLabels(REPAIR, 'kind')
  const [changing, setChanging] = useState(false)

  if (repair.status !== 'ready') return <Unanswered read={repair} />
  if (replies.status !== 'ready') return <Unanswered read={replies} />

  const { entity } = repair
  const { brief, details } = Object.fromEntries(entity.hydrated.items.map((item) => [item.section, item.data]))
  const said = replies.to(id)
  // It is the member's to change until someone has answered it.
  const open = said.length === 0 && mayDo(entity, 'edit') === 'now'

  if (changing) {
    return (
      <Screen title={brief.item}>
        <EntityForm schema={REPAIR} uuid={id} submit={t.save} onSaved={() => setChanging(false)} />
        <button type="button" onClick={() => setChanging(false)} className="mt-6 cursor-pointer text-link underline">
          {t.keep}
        </button>
      </Screen>
    )
  }

  return (
    <Screen title={brief.item}>
      <div className="grid gap-10 md:grid-cols-[minmax(0,1fr)_15rem]">
        <div className="max-w-[62ch]">
          <p className="text-subtle">
            {staff && <Sender repair={id} />}
            {kinds[brief.kind]}, <Day value={entity.hydrated.entity.created_at} />
          </p>
          {/* What a member wrote is text, never markup. */}
          <p className="mt-4 whitespace-pre-line text-lg text-body">{details.problem}</p>
          {details.photo && <img src={details.photo} alt="" className="mt-6 max-h-96 rounded-(--control-radius)" />}
          {open && <Mine id={id} onChange={() => setChanging(true)} />}
        </div>
        <Progress replies={said} />
      </div>

      <h2 className="mt-14 text-xl font-semibold text-heading">{t.replies}</h2>
      {said.length === 0 && <p className="mt-3 text-body">{t.noReplies}</p>}
      <Replies replies={said} />
      {staff && <ReplyForm repair={id} />}
    </Screen>
  )
}

function Replies({ replies }) {
  const labels = useChoiceLabels(REPLY, 'status')
  return (
    <ol className="mt-4 grid max-w-[62ch] list-none gap-6 p-0">
      {replies.map(({ $uuid, $created, status, message }) => (
        <li key={$uuid}>
          <span className="font-semibold text-heading">{labels[status]}</span>, <Day value={$created} className="text-subtle" />
          {message && <p className="mt-1 whitespace-pre-line text-body">{message}</p>}
        </li>
      ))}
    </ol>
  )
}

/** What a member may still do to their own repair. */
function Mine({ id, onChange }) {
  const t = useWords('repair')
  const { navigate } = useSubroute()
  const [asked, setAsked] = useState(false)
  const withdrawing = useStep(async () => {
    await deleteEntity({ schema: REPAIR, uuid: id })
    navigate('/', { replace: true })
  })

  return (
    <div className="mt-8 grid justify-items-start gap-4">
      {asked && <p className="text-body">{t.withdrawSure}</p>}
      <div className="flex flex-wrap gap-3">
        {asked ? (
          <>
            <button type="button" disabled={withdrawing.status === 'working'} onClick={withdrawing.run} className={button.solid}>
              {t.withdrawYes}
            </button>
            <button type="button" onClick={() => setAsked(false)} className={button.quiet}>
              {t.keep}
            </button>
          </>
        ) : (
          <>
            <button type="button" onClick={onChange} className={button.quiet}>
              {t.change}
            </button>
            <button type="button" onClick={() => setAsked(true)} className={button.quiet}>
              {t.withdraw}
            </button>
          </>
        )}
      </div>
      <Problem error={withdrawing.error} />
    </div>
  )
}
