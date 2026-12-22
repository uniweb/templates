/** A screen: what it is, what can be done from it, and what it holds. */
export default function Screen({ title, action, children }) {
  return (
    <>
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl font-bold tracking-tight text-heading">{title}</h1>
        {action}
      </div>
      {children}
    </>
  )
}
