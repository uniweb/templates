import { H1, Link, P } from '@uniweb/kit'
import { button } from '../../components/button.js'
import Cloth from './Cloth.jsx'

export default function Hero({ content }) {
  const { title, paragraphs, links } = content

  return (
    <div className="relative isolate overflow-hidden">
      <Cloth className="absolute inset-0 -z-10 size-full" />
      <div className="mx-auto max-w-(--max-content-width) px-6 pt-20 pb-64 lg:py-36">
        <H1 text={title} className="max-w-[11ch] text-5xl font-extrabold leading-[1.02] tracking-tight text-heading sm:text-6xl lg:text-7xl" />
        <P text={paragraphs} className="mt-6 max-w-[42ch] text-lg text-body sm:text-xl" />
        <div className="mt-10 flex flex-wrap gap-4">
          {links.map(({ href, label }, i) => (
            <Link key={href} href={href} className={i === 0 ? button.thread : button.quiet}>
              {label}
            </Link>
          ))}
        </div>
      </div>
    </div>
  )
}
