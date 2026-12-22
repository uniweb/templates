import { useMemo } from 'react'
import { useEntityQuery } from '@uniweb/sdk'
import { REPLY } from '../types.js'

/**
 * The replies the person signed in may read, the latest first: about one repair, or about every one
 * of theirs. `to(uuid)` gives a repair's. A list asks for them all in one question, not one for each
 * repair it draws.
 */
export function useReplies(repair) {
  const read = useEntityQuery({
    schema: REPLY,
    where: repair ? { 'repair.entity': repair } : undefined,
    sort: '$created desc',
    all: true,
  })

  const byRepair = useMemo(() => {
    const replies = {}
    // A repair that was withdrawn leaves its replies about nothing.
    for (const reply of read.records) if (reply.repair) (replies[reply.repair.entity] ??= []).push(reply)
    return replies
  }, [read.records])

  return { ...read, to: (uuid) => byRepair[uuid] ?? [] }
}
