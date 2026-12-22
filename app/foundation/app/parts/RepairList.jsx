import { SubrouteLink } from '@uniweb/kit'
import Day from '../../components/Day.jsx'
import Progress from './Progress.jsx'

/** Repairs, each leading to its own screen. The staff's are named by who sent them in. */
export default function RepairList({ repairs, replies }) {
  return (
    <ul className="list-none divide-y divide-border border-y border-border p-0">
      {repairs.map(({ uuid, brief, owner, created_at }) => (
        <li key={uuid}>
          <SubrouteLink
            to={`/repairs/${uuid}`}
            className="group grid gap-x-8 gap-y-3 py-5 text-body no-underline sm:grid-cols-[minmax(0,1fr)_13rem] sm:items-center"
          >
            <span>
              <span className="block text-lg font-semibold text-heading group-hover:text-link">{brief.item}</span>
              {owner?.brief?.display_name && `${owner.brief.display_name}, `}
              <Day value={created_at} />
            </span>
            <Progress replies={replies.to(uuid)} />
          </SubrouteLink>
        </li>
      ))}
    </ul>
  )
}
