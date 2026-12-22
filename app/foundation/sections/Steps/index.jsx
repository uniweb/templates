import { H2, H3, P } from '@uniweb/kit'
import Seam from '../../components/Seam.jsx'

export default function Steps({ content }) {
  const { title, items } = content

  return (
    <div className="mx-auto max-w-(--max-content-width) px-6 py-(--section-padding-y)">
      <H2 text={title} className="text-3xl font-bold tracking-tight text-heading sm:text-4xl" />
      <ol className="mt-12 grid list-none gap-x-8 gap-y-12 p-0 md:grid-flow-col md:auto-cols-fr">
        {items.map((item, i) => (
          <li key={i}>
            <Seam />
            <H3 text={item.title} className="mt-6 text-xl font-semibold text-heading" />
            <P text={item.paragraphs} className="mt-2 text-body" />
          </li>
        ))}
      </ol>
    </div>
  )
}
