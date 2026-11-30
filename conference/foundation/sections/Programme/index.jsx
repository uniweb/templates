import { useState } from 'react'
import { SafeHtml, H2, H3 } from '@uniweb/kit'
import { useEntities, useEntity, useEntityWriter, useMayCreate, useSession, createEntity, mayDo, SignedIn } from '@uniweb/sdk'

/**
 * The conference programme — the whole point of this template.
 *
 * ## ⭐ One section, three behaviours, and the site chooses none of them
 *
 * | the visitor | what they get |
 * |---|---|
 * | no app backend at all, or nobody signed in | the authored programme — what a static site serves |
 * | an attendee | the live programme, read-only, and their own check-ins |
 * | the organiser | the same, plus adding tracks, editing and reordering |
 *
 * Nothing here asks *which deployment am I on*. It asks what the data layer says,
 * and the data layer answers from the site's own config.
 */
export default function Programme({ content, params }) {
  const { viewer } = useSession()

  // ⛔ DO NOT ASK A QUESTION WHOSE ANSWER YOU ALREADY HAVE. Entity reads require a
  // session — that is the backend's own rule, not this app's — so querying while
  // signed out buys a guaranteed 401 on every page load, and turns "you are not
  // signed in" into an error state a visitor has to read.
  //
  // ⭐ A signed-out visitor gets the AUTHORED programme, which is the published
  // one and is complete. Signing in swaps it for the live tracks. That also makes
  // the static half meaningful on every deployment, not only on a backendless one.
  const { status, entities: tracks } = useEntities(viewer ? { schema: '@/track' } : null)

  // `absent` is NOT an empty list, and the difference decides what renders.
  // `absent` means there is no live source — no backend, or nobody signed in — so
  // show the authored content. An empty `ready` means the backend answered and the
  // programme really is empty, which is a different sentence.
  if (status === 'absent') return <Authored content={content} />
  if (status === 'loading') return <Frame content={content}><p className="opacity-60">Loading the programme…</p></Frame>
  if (status === 'error') {
    return (
      <Frame content={content}>
        <p className="mb-4 opacity-70">The live programme could not be loaded. Here is the published version:</p>
        <Authored content={content} bare />
      </Frame>
    )
  }
  // ⭐ A new engine holds no tracks: the organiser adds the first one here.
  if (tracks.length === 0) {
    return (
      <Frame content={content}>
        <p className="opacity-60">{params.emptyMessage}</p>
        <AddTrack />
      </Frame>
    )
  }

  // ⭐ No refresh after a write, here or below: every write reads again what it changed, so
  // each track, its sessions and the list redraw by themselves.
  return (
    <Frame content={content}>
      {tracks.map((track) => (
        <Track key={track.uuid} track={track} />
      ))}
      <AddTrack />
    </Frame>
  )
}

function Frame({ content, children }) {
  return (
    <section className="px-[var(--section-padding-x)] py-[var(--section-padding-y)]">
      <div className="mx-auto max-w-[var(--max-content-width)] space-y-8">
        {content.title && <H2 text={content.title} className="text-3xl font-semibold text-heading" />}
        {children}
      </div>
    </section>
  )
}

/**
 * The programme as the author wrote it — what a signed-out visitor sees, and what a
 * site with no backend serves.
 *
 * ⚠️ The shape is the PARSER's, not the markdown's. A `###` heading followed by a
 * list becomes an **item** with a `title` and `lists`; each list entry carries
 * `paragraphs`, already HTML. There is no `content.body` — reaching for one is the
 * mistake this comment exists to stop, and it fails silently by rendering nothing.
 */
function Authored({ content, bare = false }) {
  const body = (
    <div className="space-y-6">
      {content.items?.map((item, i) => (
        <article key={i} className="rounded-[var(--radius-lg)] border border-[var(--border)] p-5">
          {item.title && <H3 text={item.title} className="mb-3 text-xl font-semibold text-heading" />}
          <ol className="space-y-2">
            {(item.lists?.[0] || []).map((entry, j) => (
              <li key={j} className="flex items-start gap-3 rounded-[var(--radius-md)] bg-[var(--section)] p-3">
                <span className="w-6 shrink-0 text-right opacity-50">{j + 1}</span>
                {/* ⚠️ The prop is `value`, not `html`. A wrong prop name here
                    renders NOTHING and throws nothing — the row keeps its number
                    and loses its text, which reads as missing data. */}
                <SafeHtml className="grow" value={entry.paragraphs} />
              </li>
            ))}
          </ol>
        </article>
      ))}
    </div>
  )
  return bare ? body : <Frame content={content}>{body}</Frame>
}

/**
 * ⭐ A new track, for whoever may add one: here the organiser, since `blueprint.yml` leaves
 * `@/track` closed to everyone but the site's owner. Ask the engine, not a role —
 * `useMayCreate` answers `now` only for a viewer whose create will succeed, under the name
 * asked (`@/track`), whatever scope the foundation is registered under.
 */
function AddTrack() {
  const { types } = useMayCreate({ schemas: ['@/track'] })
  const [busy, setBusy] = useState(false)
  if (types['@/track'] !== 'now') return null
  return (
    <form
      className="flex flex-wrap items-center gap-2 rounded-[var(--radius-lg)] border border-dashed border-[var(--border)] p-4"
      onSubmit={async (event) => {
        event.preventDefault()
        const form = event.currentTarget
        const fields = new FormData(form)
        setBusy(true)
        try {
          await createEntity({
            schema: '@/track',
            items: [{ section: 'identity', data: { name: fields.get('name'), summary: fields.get('summary') || '' } }],
          })
          form.reset()
        } finally {
          setBusy(false)
        }
      }}
    >
      <input name="name" required placeholder="Track name" className="grow rounded border border-[var(--border)] px-2 py-1" />
      <input name="summary" placeholder="Summary" className="grow rounded border border-[var(--border)] px-2 py-1" />
      <button type="submit" disabled={busy} className="rounded bg-[var(--primary)] px-3 py-1 text-white">
        Add track
      </button>
    </form>
  )
}

function Track({ track }) {
  // ⚠️ A listed record is a SUMMARY — its brief, and no items. The sessions are the
  // track's items, so they are read from the track itself; each carries `section`,
  // its section's name, which is how the list below finds them.
  const { entity } = useEntity({ schema: '@/track', uuid: track.uuid })
  const sessions = (entity?.hydrated?.items || []).filter((item) => item.section === 'sessions')
  const writer = useEntityWriter({ schema: '@/track', uuid: track.uuid })

  // ⛔ This decides what to DRAW, never what is allowed. A track is the organiser's
  // entry, and the store refuses a write to it by anyone else, so an attendee who
  // calls the write anyway is refused there. Showing the controls to the wrong person
  // would be untidy; relying on hiding them would be a security model made of CSS.
  //
  // ⭐ Ask the track, not the viewer: `mayDo(entity, 'edit')` reads the engine's own
  // answer for this viewer and this entry — `now` for the organiser whose track it is,
  // `no` for an attendee. ⛔ Not a role: which roles a session carries is the engine's
  // to decide.
  const mayEdit = entity ? mayDo(entity, 'edit') === 'now' : false

  return (
    <article className="rounded-[var(--radius-lg)] border border-[var(--border)] p-5">
      <header className="mb-4">
        <h3 className="text-xl font-semibold text-heading">{track.brief?.name}</h3>
        {track.brief?.summary && <p className="opacity-70">{track.brief.summary}</p>}
      </header>

      <ol className="space-y-2">
        {sessions.map((item, index) => (
          <li key={item.id} className="flex items-start gap-3 rounded-[var(--radius-md)] bg-[var(--section)] p-3">
            <span className="w-6 shrink-0 text-right opacity-50">{index + 1}</span>
            <div className="grow">
              <p className="font-medium">{item.data.title}</p>
              <p className="text-sm opacity-70">
                {[item.data.speaker, item.data.room, item.data.minutes && `${item.data.minutes} min`]
                  .filter(Boolean)
                  .join(' · ')}
              </p>
            </div>
            <CheckIn session={item} />
            <SignedIn>
              {mayEdit && (
                <SessionControls
                  writer={writer}
                  item={item}
                  canMoveUp={index > 0}
                  // ⚠️ Moving UP means landing after the item TWO back — after the
                  // one directly before it is where it already is, so the obvious
                  // version is a silent no-op. `'first'` when there is no such item.
                  target={index > 1 ? { after: sessions[index - 2].id } : 'first'}
                />
              )}
            </SignedIn>
          </li>
        ))}
      </ol>

      <SignedIn>{mayEdit && <AddSession writer={writer} />}</SignedIn>

      {writer.error?.kind === 'conflict' && (
        // ⭐ A conflict is reported, never resolved. Someone else changed this while
        // it was on screen, and only a person can decide what that means — a retry
        // would "succeed" by overwriting a change nobody looked at.
        <p className="mt-3 text-sm text-amber-700">
          Someone else changed this session while you were editing. Reload to see their version.
        </p>
      )}
    </article>
  )
}

function SessionControls({ writer, item, canMoveUp, target }) {
  const [editing, setEditing] = useState(false)

  const save = async (event) => {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    // ⚠️ Whole-data replace — round-trip every field you are not editing, or it is
    // gone. The writer sends what you give it.
    await writer.update(item.id, {
      ...item.data,
      title: form.get('title'),
      speaker: form.get('speaker'),
    })
    setEditing(false)
  }

  if (editing) {
    return (
      <form onSubmit={save} className="flex shrink-0 items-center gap-2">
        <input name="title" defaultValue={item.data.title} className="rounded border border-[var(--border)] px-2 py-1" />
        <input name="speaker" defaultValue={item.data.speaker} className="w-32 rounded border border-[var(--border)] px-2 py-1" />
        <button type="submit" className="rounded bg-[var(--primary)] px-2 py-1 text-white">Save</button>
        <button type="button" onClick={() => setEditing(false)} className="opacity-60">Cancel</button>
      </form>
    )
  }

  return (
    <div className="flex shrink-0 items-center gap-2 text-sm">
      <button type="button" onClick={() => setEditing(true)} className="opacity-70 hover:opacity-100">Edit</button>
      {canMoveUp && (
        // ⭐ Reordering names a NEIGHBOUR or an end, never an index. The client does
        // not compute an order number — two organisers arranging one list from local
        // sequence numbers is how a programme ends up in an order neither chose.
        <button
          type="button"
          onClick={() => writer.move(item.id, target)}
          className="opacity-70 hover:opacity-100"
          title="Move up"
        >
          ↑
        </button>
      )}
      <button
        type="button"
        onClick={() => writer.remove(item.id)}
        className="opacity-70 hover:opacity-100"
      >
        Remove
      </button>
    </div>
  )
}

function AddSession({ writer }) {
  return (
    <form
      className="mt-4 flex items-center gap-2 border-t border-[var(--border)] pt-4"
      onSubmit={async (event) => {
        event.preventDefault()
        // ⚠️ Take the form before the first `await`: React empties `event.currentTarget`
        // once the handler has returned, so after it there is no form to reset.
        const form = event.currentTarget
        const fields = new FormData(form)
        await writer.create({ title: fields.get('title'), speaker: fields.get('speaker') }, { section: 'sessions' })
        form.reset()
      }}
    >
      <input name="title" required placeholder="Session title" className="grow rounded border border-[var(--border)] px-2 py-1" />
      <input name="speaker" placeholder="Speaker" className="w-40 rounded border border-[var(--border)] px-2 py-1" />
      <button type="submit" disabled={writer.status === 'working'} className="rounded bg-[var(--primary)] px-3 py-1 text-white">
        Add session
      </button>
    </form>
  )
}

/**
 * ⭐ The check-in — the sharpest thing in this template.
 *
 * The record is written to an `append_only` section, so once it exists **nobody can
 * edit or remove it**: not another attendee, not the organiser, and not the person
 * who wrote it. That is not a hidden button. A foundation runs with exactly the
 * viewer's authority, and the store refuses the write.
 */
function CheckIn({ session }) {
  const { viewer } = useSession()
  // `mine`: the viewer's own record — the one to write to, even on a service that lets
  // members read each other's.
  const { entities } = useEntities(viewer ? { schema: '@/attendance', scope: 'mine' } : null)
  const mine = entities[0]
  // The check-ins are the record's items — read from the record, as a track's are.
  const { entity: attendance } = useEntity(mine ? { schema: '@/attendance', uuid: mine.uuid } : null)
  const writer = useEntityWriter(mine ? { schema: '@/attendance', uuid: mine.uuid } : null)
  const [busy, setBusy] = useState(false)

  if (!viewer) return null

  const already = (attendance?.hydrated?.items || []).some(
    (item) => item.section === 'checkins' && item.data?.session === String(session.id),
  )
  if (already) {
    return (
      <span className="shrink-0 text-sm opacity-60" title="Recorded — and it cannot be unmade">
        ✓ attended
      </span>
    )
  }

  const record = async () => {
    setBusy(true)
    try {
      // ⚠️ First check-in of the conference has no record to append to. Creating it
      // here — rather than seeding one per account somewhere — keeps the entity's
      // existence a consequence of using the feature, which is what an app usually
      // wants: no empty rows for people who never attended anything.
      if (!mine) {
        await createEntity({
          schema: '@/attendance',
          items: [{ section: 'identity', data: { note: 'My conference' } }],
        })
        return
      }
      // ⚠️ `section` is required, and it is the whole point here: `checkins` is the
      // section declared `append_only`. An item that lands anywhere else is stored
      // happily and is NOT tamper-evident.
      await writer.create({ session: String(session.id), at: new Date().toISOString() }, { section: 'checkins' })
    } finally {
      setBusy(false)
    }
  }

  return (
    <button
      type="button"
      onClick={record}
      disabled={busy}
      className="shrink-0 rounded border border-[var(--border)] px-2 py-1 text-sm hover:bg-[var(--section)]"
      title={mine ? 'Record that you attended — this cannot be undone' : 'Start your record'}
    >
      {mine ? 'I attended' : 'Start my record'}
    </button>
  )
}
