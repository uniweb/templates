import { useSubroute } from '@uniweb/kit'
import { useEntity, useEntityWriter } from '@uniweb/sdk'
import { button } from '../../components/button.js'
import EntityForm from '../parts/EntityForm.jsx'
import Screen from '../parts/Screen.jsx'
import { Problem, Unanswered } from '../parts/States.jsx'
import Confirmed from '../sign-in/Confirmed.jsx'
import { NOTICE } from '../types.js'
import { useWords } from '../words.js'

/** Writes a notice, or corrects the one its address names. */
export default function Notice({ id }) {
  return id ? <Correct id={id} /> : <Write />
}

function Write() {
  const t = useWords('notices')
  const { navigate } = useSubroute()
  return (
    <Screen title={t.write}>
      <EntityForm schema={NOTICE} submit={t.publish} onSaved={() => navigate('/notices', { replace: true })} />
    </Screen>
  )
}

function Correct({ id }) {
  const t = useWords('notices')
  const { navigate } = useSubroute()
  const notice = useEntity({ schema: NOTICE, uuid: id })
  const writer = useEntityWriter({ schema: NOTICE, uuid: id })
  if (notice.status !== 'ready') return <Unanswered read={notice} />

  // A draft is left out of what visitors read, whatever the type. The staff still see it here.
  const isDown = notice.entity.hydrated.entity.disabled

  return (
    <Screen title={t.correct}>
      <Confirmed entry={notice.entity}>
        <EntityForm schema={NOTICE} uuid={id} submit={t.save} onSaved={() => navigate('/notices')} />
        <div className="mt-10 grid justify-items-start gap-4 border-t border-border pt-8">
          <button type="button" disabled={writer.status === 'working'} onClick={() => writer.setDraft(!isDown).catch(() => {})} className={button.quiet}>
            {isDown ? t.putBack : t.takeDown}
          </button>
          <Problem error={writer.error} />
        </div>
      </Confirmed>
    </Screen>
  )
}
