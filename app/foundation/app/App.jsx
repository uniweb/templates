import { onDemand, Subroutes } from '@uniweb/kit'
import Entrance from './sign-in/Entrance.jsx'
import Shell from './parts/Shell.jsx'
import { DidntArrive, Unanswered, Waiting } from './parts/States.jsx'
import Account from './screens/Account.jsx'
import NewRepair from './screens/NewRepair.jsx'
import NoSuchScreen from './screens/NoSuchScreen.jsx'
import Repair from './screens/Repair.jsx'
import Repairs from './screens/Repairs.jsx'
import { useStaff } from './staff/useStaff.js'
import { useWords } from './words.js'

// The staff's screens, fetched when one of the staff opens them. A member never downloads them.
const states = { waiting: Waiting, failed: DidntArrive }
const Workbench = onDemand(() => import('./staff/Workbench.jsx'), states)
const Notices = onDemand(() => import('./staff/Notices.jsx'), states)
const Notice = onDemand(() => import('./staff/Notice.jsx'), states)

/** The app: who comes in, and which screen each address shows. */
export default function App({ title, text }) {
  return (
    <Entrance title={title} text={text}>
      <Screens />
    </Entrance>
  )
}

function Screens() {
  const t = useWords('menu')
  const asked = useStaff()
  if (asked.status !== 'ready') return <Unanswered read={asked} />

  const { staff } = asked
  const menu = staff
    ? { '/': t.workbench, '/notices': t.notices, '/account': t.account }
    : { '/': t.repairs, '/new': t.newRepair, '/account': t.account }

  return (
    <Shell menu={menu}>
      <Subroutes
        routes={{
          '/': staff ? <Workbench /> : <Repairs />,
          '/new': <NewRepair />,
          '/repairs/:id': <Repair staff={staff} />,
          '/account': <Account />,
          ...(staff && {
            '/notices': <Notices />,
            '/notices/new': <Notice />,
            '/notices/:id': <Notice />,
          }),
        }}
        notFound={<NoSuchScreen />}
      />
    </Shell>
  )
}
