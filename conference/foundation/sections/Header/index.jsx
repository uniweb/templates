import { useState } from 'react'
import { Link, isBackendEnabled, Span } from '@uniweb/kit'
import { useSession, useSignIn, useSignUp, useMailedLink, SignedIn, SignedOut } from '@uniweb/sdk'

/**
 * The site header, with a sign-in affordance — but only where signing in means
 * something.
 *
 * ⭐ `isBackendEnabled()` is a SYNCHRONOUS read, not a probe. Which services a site
 * has was settled when it was published and travels in its config, so there is no
 * handshake and no await. A site with no app backend draws no sign-in control at
 * all — not a disabled one, and not an explanation. A visitor has no stake in which
 * services the operator provisioned, and "sign-in is not available" reads like a
 * breakage when it is simply a feature the site does not have.
 */
export default function Header({ content, block }) {
  const website = block?.website
  const backend = isBackendEnabled()

  return (
    <header className="border-b border-[var(--border)]">
      <div className="mx-auto flex min-h-[var(--header-height)] max-w-[var(--max-content-width)] flex-wrap items-center justify-between gap-2 px-[var(--section-padding-x)] py-2">
        <Link href="/" className="font-semibold text-heading no-underline">
          <Span text={content?.title || website?.name || 'Conference'} />
        </Link>
        {backend && <Account />}
      </div>
    </header>
  )
}

function Account() {
  const { viewer, adminHref } = useSession()

  return (
    <div className="flex flex-wrap items-center gap-3 text-sm">
      <SignedIn>
        {/* ⚠️ The viewer is the session as the engine answers it: the account is
            `viewer.account`, so its handle is `viewer.account.handle`. Reaching for
            `viewer.handle` renders nothing, silently. */}
        <span className="opacity-70">{viewer?.account?.handle || viewer?.account?.username}</span>
        {/* ⭐ Set only for an account the engine's administration admits — the
            organiser — and null for everyone else, so it is drawn only when set.
            A plain link: a navigation, never a fetch. */}
        {adminHref && (
          <a href={adminHref} className="rounded border border-[var(--border)] px-3 py-1 no-underline">
            Admin
          </a>
        )}
        <SignOutButton />
      </SignedIn>

      <SignedOut>
        <SignInOrUp />
      </SignedOut>

      <MailedLink />
    </div>
  )
}

/**
 * Sign in, or create an account. `blueprint.yml` opens signing up to anyone, so an
 * attendee joins here; the organiser is the engine's owner, who has an account already.
 */
function SignInOrUp() {
  const [joining, setJoining] = useState(false)
  return joining ? <SignUp onBack={() => setJoining(false)} /> : <SignIn onJoin={() => setJoining(true)} />
}

function SignIn({ onJoin }) {
  // ⚠️ `signIn`, not `submit` — the hook's own name for the action.
  const { signIn, status, error } = useSignIn()

  return (
    <form
      className="flex flex-wrap items-center gap-2"
      onSubmit={(event) => {
        event.preventDefault()
        const form = new FormData(event.currentTarget)
        // A refusal is the hook's `error`, drawn below, so the promise needs nothing more.
        signIn({ username: form.get('username'), password: form.get('password') }).catch(() => {})
      }}
    >
      {/* An account signs in by its username or its address. */}
      <input name="username" placeholder="email or username" autoComplete="username" className="w-40 rounded border border-[var(--border)] px-2 py-1" />
      <input name="password" type="password" placeholder="password" autoComplete="current-password" className="w-28 rounded border border-[var(--border)] px-2 py-1" />
      <button type="submit" disabled={status === 'working'} className="rounded bg-[var(--primary)] px-3 py-1 text-white">
        {status === 'working' ? 'Signing in…' : 'Sign in'}
      </button>
      <button type="button" onClick={onJoin} className="underline opacity-70">
        Create an account
      </button>
      {/* The refusal is the server's own words, not a sentence invented here. */}
      {error && <span className="text-red-600">{error.detail || error.title}</span>}
    </form>
  )
}

function SignUp({ onBack }) {
  const { signUp, status, error, sent } = useSignUp()

  // ⭐ The engine answers the same whether or not the address has an account here, so the
  // page says the same: it never tells a visitor who has signed up.
  if (sent) return <span>Check {sent.email} for a link to confirm your address, then sign in.</span>

  return (
    <form
      className="flex flex-wrap items-center gap-2"
      onSubmit={(event) => {
        event.preventDefault()
        const form = new FormData(event.currentTarget)
        signUp({ email: form.get('email'), password: form.get('password') }).catch(() => {})
      }}
    >
      <input name="email" type="email" required placeholder="email" autoComplete="email" className="w-40 rounded border border-[var(--border)] px-2 py-1" />
      <input name="password" type="password" required placeholder="password" autoComplete="new-password" className="w-28 rounded border border-[var(--border)] px-2 py-1" />
      <button type="submit" disabled={status === 'working'} className="rounded bg-[var(--primary)] px-3 py-1 text-white">
        {status === 'working' ? 'Creating…' : 'Create account'}
      </button>
      <button type="button" onClick={onBack} className="underline opacity-70">
        Sign in instead
      </button>
      {error && <span className="text-red-600">{error.detail || error.title}</span>}
    </form>
  )
}

/**
 * ⭐ The links the engine mails land on the site's root, and the header is on every
 * page, so it is where they are finished: `useMailedLink` confirms an address as the
 * page loads, then takes the token off the address.
 */
function MailedLink() {
  const link = useMailedLink()
  if (link.step !== 'verify') return null
  if (link.status === 'done') return <span>Your address is confirmed. Sign in.</span>
  if (link.status === 'error') return <span className="text-red-600">This link was used, or it has expired.</span>
  return null
}

function SignOutButton() {
  const { signOut } = useSession()
  return (
    <button type="button" onClick={() => signOut()} className="rounded border border-[var(--border)] px-3 py-1">
      Sign out
    </button>
  )
}
