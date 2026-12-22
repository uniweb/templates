import { useSubroute } from '@uniweb/kit'
import EntityForm from '../parts/EntityForm.jsx'
import Screen from '../parts/Screen.jsx'
import { REPAIR } from '../types.js'
import { useWords } from '../words.js'

export default function NewRepair() {
  const t = useWords('newRepair')
  const { navigate } = useSubroute()

  return (
    <Screen title={t.title}>
      <EntityForm schema={REPAIR} submit={t.send} onSaved={(saved) => navigate(`/repairs/${saved.uuid}`, { replace: true })} />
    </Screen>
  )
}
