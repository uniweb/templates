import { H1, P } from '@uniweb/kit'

/** What someone meets on the way in: a title, a text, and the one thing to do. */
export default function Door({ title, text, children }) {
  return (
    <div className="max-w-md">
      <H1 text={title} className="text-4xl font-bold tracking-tight text-heading" />
      <P text={text} className="mt-4 text-lg text-body" />
      {children && <div className="mt-8">{children}</div>}
    </div>
  )
}
