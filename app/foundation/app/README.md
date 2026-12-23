# The app

The site's signed-in part. An author sees one section, of type `App`, on the one page that says `subroutes: true`. The section type takes that section's title, text and words, and hands them to `App.jsx` as ordinary props. From there on this is a React app like any other: nothing in this folder knows what a section or a page is.

| | |
|---|---|
| `App.jsx` | who comes in, and the screen each address shows |
| `sign-in/` | signing in, saying your name, and confirming it's you |
| `screens/` | what a member sees |
| `staff/` | what the staff see, in files a member never downloads |
| `parts/` | what the screens share: the shell, the form made from a type, waiting and failing |
| `types.js`, `words.js` | the data types it uses, and the words it says |

Two things it depends on live elsewhere: the types, in `schemas/`, and who may add and read each of them, in the site's `blueprint.yml`.

## Try it

`uniweb dev` serves the site against the Application Engine on your machine. If this project has none yet, `uniweb engine setup` gives it one.

- **As a member**, open `/members` and sign in with any address. That engine mails nobody: `uniweb engine guide` says where it keeps what it would send, your code included.
- **As the staff**, sign in as the site's owner, who may do all that the staff may. `uniweb engine status` prints a link that does it, and the sign-in holds on the site too, at the `localhost` address `uniweb dev` prints. The console the link opens is where the owner puts other people in the Staff team.

## Change it

**A field.** Add it to its type in `schemas/`. The forms have it at once, with its label, its choices and its rules, since `parts/EntityForm.jsx` draws what the type declares. `parts/Field.jsx` takes one more line for a kind of field it doesn't draw yet.

**A screen.** Write it in `screens/`, give it an address in `App.jsx`, and a line in the menu there if it needs one. A screen settles its read before it draws anything of the answer:

```jsx
const repair = useEntity({ schema: REPAIR, uuid: id })
if (repair.status !== 'ready') return <Unanswered read={repair} />
```

**A word.** They are all in `sections/App/labels.js`, by screen. A page can also rewrite or translate any of them with a block named for its group, and no code:

````markdown
```yaml:menu
repairs: My repairs
```
````

**A kind of entry.** Write its type in `schemas/`, name it in `types.js`, and say in `blueprint.yml` who may add it and read it: a type the file leaves out is closed to everyone but the owner. The engine takes that file once. On your machine, `uniweb engine reset --yes` starts it over, without its test data.

## Keep it this way

- **Ask what a person may do, never who they are.** `useMayCreate` and `mayDo` say what the engine will accept, so a screen never offers what would be refused. The engine decides either way.
- **What a person wrote is text.** `{brief.item}` draws it. Kit's `P` and `H1` draw markup, and are for what the page's author wrote.
- **Say every failure.** `<Problem error={…} />` words it for the reader, and `useStep` gives a button of yours the `status` and `error` the SDK's own steps have.
- **Split the code where the people split.** Kit's `onDemand` keeps the app out of the public pages, and the staff's screens out of the members' app. Each is fetched when someone opens it, and `DidntArrive` in `parts/States.jsx` is what they see if it doesn't come.
