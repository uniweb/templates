import Seam from '../../components/Seam.jsx'
import { REPLY } from '../types.js'
import { useWords } from '../words.js'
import { useChoiceLabels } from './useChoiceLabels.js'

// How far each answer takes a repair. One nobody has answered hasn't begun, and one that can't be
// mended never does. What each is called is the type's (schemas/repair-reply.yml).
const SEWN = { 'bring-in': 0.25, mending: 0.5, ready: 0.75, collected: 1 }

/** Where a repair stands: its latest reply's status, in words and as a seam sewn that far. */
export default function Progress({ replies }) {
  const { sent } = useWords('repairs')
  const labels = useChoiceLabels(REPLY, 'status')
  const status = replies[0]?.status

  return (
    <span className="grid content-start gap-2 font-medium text-heading">
      {status ? labels[status] : sent}
      <Seam sewn={SEWN[status] ?? 0} />
    </span>
  )
}
