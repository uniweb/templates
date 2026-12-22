import { Link, P } from '@uniweb/kit'

export default function Footer({ content }) {
  const { title, paragraphs, lists } = content
  const links = (lists[0] ?? []).flatMap((item) => item.links[0] ?? [])

  return (
    <div className="border-t border-border">
      <div className="mx-auto flex max-w-(--max-content-width) flex-wrap justify-between gap-x-12 gap-y-6 px-6 py-10">
        <div>
          <P text={title} className="font-bold text-heading" />
          <P text={paragraphs} className="mt-1 text-subtle" />
        </div>
        <ul className="flex list-none flex-wrap gap-x-8 gap-y-2 p-0">
          {links.map(({ href, label }) => (
            <li key={href}>
              <Link href={href} className="text-body hover:text-link">
                {label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

Footer.as = 'footer'
