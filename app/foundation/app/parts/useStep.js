import { useState } from 'react'

/**
 * Something a button or a form does, in the shape the SDK's own steps have: a `status` while it is
 * under way, and an `error` when it was refused.
 *
 *     const leaving = useStep(signOut)
 *     <button onClick={leaving.run}>Sign out</button>
 *     <Problem error={leaving.error} />
 */
export function useStep(work) {
  const [state, setState] = useState({ status: 'idle', error: null })

  const run = async () => {
    setState({ status: 'working', error: null })
    try {
      await work()
      setState({ status: 'done', error: null })
    } catch (error) {
      setState({ status: 'error', error })
    }
  }

  return { ...state, run }
}
