import { useMayCreate } from '@uniweb/sdk'
import { REPLY } from '../types.js'

/**
 * Whether the person signed in is one of the staff: a read, whose `staff` counts once its `status` is
 * `ready`. The staff are whoever may reply to a repair, which the site's blueprint.yml gives a team. So
 * the app asks what they may do, and never which team they are in.
 */
export function useStaff() {
  const asked = useMayCreate({ schemas: [REPLY] })
  return { ...asked, staff: asked.types[REPLY] === 'now' }
}
