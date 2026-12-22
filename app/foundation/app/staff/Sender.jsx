import { useEntities } from '@uniweb/sdk'
import { REPAIR } from '../types.js'

/**
 * Who sent a repair in. An entry read on its own doesn't say whose it is, and a list of them does, so
 * this looks in the workbench's: the same read, so it is asked again only for someone who came
 * straight here.
 */
export default function Sender({ repair }) {
  const { entities } = useEntities({ schema: REPAIR, all: true })
  const name = entities.find(({ uuid }) => uuid === repair)?.owner?.brief?.display_name
  return name ? <>{name}, </> : null
}
