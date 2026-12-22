const base =
  'inline-flex items-center justify-center whitespace-nowrap rounded-(--control-radius) px-4 py-2.5 font-semibold sm:px-5 no-underline cursor-pointer disabled:cursor-default disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring'

/** How a button looks, on whatever draws it: a `<button>`, a `Link` or a `SubrouteLink`. */
export const button = {
  solid: `${base} bg-primary text-primary-foreground hover:bg-primary-hover`,
  thread: `${base} bg-accent-400 text-neutral-950 hover:bg-accent-300`,
  quiet: `${base} border border-border text-heading hover:border-heading`,
}
