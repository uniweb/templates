# Creating Templates

This guide covers how to create, test, and publish official Uniweb templates using the format 2 content template structure.

## How Templates Work

Templates provide **content only** — section type components, pages, theme configuration, and records. The CLI provides all structural scaffolding (`package.json`, `vite.config.js`, the site's `entry.js`, `pnpm-workspace.yaml`, etc.) from its built-in package templates. This means:

- Templates never duplicate structural files
- Structural upgrades (new Vite version, new runtime features) happen in the CLI, not in every template
- Templates are smaller — only unique content ships in the tarball

## Directory Structure

Each template lives at the repo root with this structure:

```
marketing/
├── template.json           # Required: Template metadata
├── preview.png             # Optional: Preview image
├── foundation/             # Foundation content → scaffolds into the project's foundation folder (src/ by default)
│   ├── main.js             # Foundation config: capabilities, vars (optional — the CLI scaffolds a default)
│   ├── styles.css          # Foundation styles
│   └── sections/           # Section type components
│       └── Hero/
│           ├── index.jsx
│           └── meta.js
└── site/                   # Site content → scaffolds into the project's site/
    ├── site.yml.hbs        # Site configuration (Handlebars-processed)
    ├── theme.yml            # Theme variables
    ├── layout/
    │   ├── header.md
    │   └── footer.md
    ├── pages/
    │   └── home/
    │       ├── page.yml
    │       └── 1-hero.md
    ├── records/             # Optional: the site's records, by data schema
    │   └── folder.yml       # Optional: sorts records into folders
    ├── queries.yml          # Optional: named queries over them
    ├── locales/             # Optional: i18n translations
    └── public/              # Optional: static assets
```

> **"Foundation" is a concept, not a required folder name.** A foundation is code that exposes an interface for non-code selection and configuration — section types, theme variables, layouts. The `foundation/` and `site/` folders above are just the two content buckets the CLI reads; they don't dictate folder names in the generated project. In a standard project pairing one site with one foundation, the foundation's code lives in `src/` and the site in `site/`, and the CLI points `site.yml`'s `foundation:` field at it. Multi-foundation layouts use explicit names (see [Multi-Package Templates](#multi-package-templates)).

## What to Include

Templates contain only content — the unique parts that make each template different.

**Foundation content** (in the template's `foundation/` folder):
- `main.js` — foundation config: capabilities and an optional `vars` export (the CLI scaffolds a default, so include this only to customize)
- `styles.css` — foundation-level styles
- `sections/` — section type components (JSX + optional `meta.js`)
- `layouts/` — custom layout components (if any)
- `components/` — internal (non-addressable) components (if any)
- `schemas/` — the data schemas of the site's records (if it has any), which a section's `meta.js` names under the key it reads: `data: { products: '@/product' }`

**Records need a data schema.** Without one, a template's records are static files once the site
is pushed to a backend — nothing to query, edit in an app, or copy into a site made from the
template. Define the type in `foundation/schemas/<name>.yml` as the foundation's own (`@/product`),
and use a standard one (`@std/article`, `@std/person`, …) only when it fits the records as written.
A key named for a query (`products`) that is not a schema itself takes the type its sections give
it, so the records can stay in `records/products/`. Name your own schemas distinctly from the
standard ones and from other templates': foundations installed side by side under one scope share
one namespace, and two schemas of one name collide there.

**Site content:**
- `site.yml.hbs` — site configuration (processed through Handlebars). Give the site its own `name`, a `description` and `tags`: an app that offers the template shows them on its card, and a site made from the template starts with that name. Tags are standard ids from [`@uniweb/schemas`](https://github.com/uniweb/schemas#site-tags). `node lint.mjs` checks all three.
- `theme.yml` — theme variables
- `layout/` — header, footer, sidebar content (markdown)
- `pages/` — page content (markdown + page.yml)
- `records/` (with its optional `folder.yml`) + `queries.yml` — the site's records, how they are organized, and how they are reached (if any)
- `locales/` — i18n translation files (if any)
- `public/` — static assets like favicon, images, data files

**Do NOT include** (the CLI generates these from package templates):
- `package.json` (root, foundation, or site)
- `vite.config.js`
- `entry.js` (the site's entry point)
- `index.html`
- `pnpm-workspace.yaml`
- `.gitignore`
- `.vscode/`
- `README.md`
- `AGENTS.md`

## template.json

Required file at the template root. It says how to scaffold the template:

```json
{
  "name": "Marketing",
  "format": 2,
  "components": ["Hero", "Features", "Pricing", "Testimonials", "CTA"]
}
```

| Field | Required | Description |
|-------|----------|-------------|
| `name` | Yes | Human-readable template name — the same as its `name` in `manifest.json` |
| `format` | Yes | Must be `2` for content templates |
| `components` | No | The section types the site uses; `uniweb add site --from` names them |
| `packages` | No | Multi-package declaration (see below) |
| `dependencies` | No | Extra dependencies to merge into scaffolded `package.json` files (see below) |
| `engine` | When the site asks for `backend` | The oldest Application Engine release the template works with (see below) |

**How the template is listed** — its `name`, `description` and `tags` — is its entry in `manifest.json`, which the `create` picker, `uniweb template list` and the release notes read. `template.json` carries no description or tags, and `node lint.mjs` keeps the two names equal. A CLI scaffolds the templates of the release it was published with, so a template declares no CLI version range.

### Dependencies

Every scaffolded project already gets the framework's base dependencies (`@uniweb/core`, `@uniweb/kit`, `@uniweb/build`, `@uniweb/runtime`, etc.) from the CLI's built-in package templates. Use `dependencies` in `template.json` only for **extra** packages your template needs on top of the base — for example, `@uniweb/press`, `@uniweb/loom`, `@uniweb/scholar`, or third-party libraries like `lucide-react`.

```json
{
  "dependencies": {
    "foundation": {
      "@uniweb/press": "{{version \"@uniweb/press\"}}",
      "citestyle": "^1.0.1"
    },
    "site": {
      "lucide-react": "^0.400.0"
    }
  }
}
```

Each inner object keys by package type (`foundation`, `site`, or a named package from the `packages` array). Values are version strings merged into the matching scaffolded `package.json` at scaffold time.

**Rules:**

1. **`@uniweb/*` packages MUST use the `{{version "@uniweb/X"}}` helper.** Version strings are processed through Handlebars before being written. The helper resolves to the current workspace version at scaffold time, so templates never drift out of sync with framework releases. Never hardcode a version like `"^0.2.0"` for `@uniweb/*` packages.

2. **Third-party packages used across multiple templates must match `standard-deps.json`.** The repo-root `standard-deps.json` lists canonical versions for shared third-party dependencies (e.g., `lucide-react`, `citestyle`). If your template uses one of these, copy the exact version string. If you need a newer version, update `standard-deps.json` and every template using it in the same change.

3. **Third-party packages used by only your template** may be pinned however you like.

Run `node lint.mjs` at the repo root to validate these rules locally. CI runs the same check on every push.

### The engine a web app needs

A template whose site asks for its `backend` service holds code for an Application Engine, and an older engine can lack something that code uses. Name the oldest release you have run the template on, as a string:

```json
{
  "engine": "1.12"
}
```

It becomes `uniweb.engine` in the `package.json` of the foundation made from the template, so an older engine refuses the foundation and says which release it needs. With none, an engine takes what it can, and a member finds out what is missing. Before you name a release, run the template on an engine a developer can download (`npx uniweb engine setup`), and use the app as a member and as its owner.

### Multi-Package Templates

Templates with extensions or multiple foundations use the `packages` array:

```json
{
  "name": "Extensions Demo",
  "compatible": ">=0.7.0",
  "format": 2,
  "packages": [
    { "type": "foundation", "name": "foundation" },
    { "type": "extension", "name": "effects" },
    { "type": "site", "name": "site", "foundation": "foundation" }
  ]
}
```

Each package entry declares:
- `type` — `"foundation"`, `"extension"`, or `"site"`
- `name` — directory name within the template
- `foundation` — (sites only) which foundation this site uses

The CLI reads this array to scaffold the correct package structure, workspace configuration, and build scripts.

## Handlebars Processing

Files ending in `.hbs` are processed through Handlebars. The `.hbs` extension is removed in the output.

**Available variable:**
- `{{projectName}}` — the project name given to `create`, which is its folder's name (`my-site`). Keep it out of what a site shows: a site's name is `name` in its `site.yml`, which a header shows (`website.name`) when it has no title of its own. `node lint.mjs` refuses `{{projectName}}` in a site's content.

**Version helper:**
```handlebars
{{version "@uniweb/build"}}    → "^0.80.3" (the version the CLI running create pins)
{{version "build"}}            → same, @uniweb/ prefix auto-added
```

**Supported file types for `.hbs` processing:**
- Code: `.js`, `.jsx`, `.ts`, `.tsx`, `.mjs`, `.cjs`
- Data: `.json`, `.yml`, `.yaml`
- Content: `.md`, `.mdx`
- Markup: `.html`, `.htm`, `.css`, `.scss`
- Other: `.txt`, `.xml`, `.svg`, `.vue`, `.astro`

Binary files (images, fonts, etc.) are copied as-is.

## Testing Templates

Test with the CLI's `create` command, naming the template by its path — a bare name such as `marketing` downloads the release your CLI was published with, not your copy. Run it from outside your clone, so the test project does not land in the repo:

```bash
# From the folder that holds your clone of this repo (cloned as templates/)
npx uniweb@latest create test-project --template ./templates/marketing

cd test-project
pnpm install
pnpm dev
```

The CLI detects format 2 from `template.json`, scaffolds the project structure from its package templates, and overlays the template's content.

You can also test the `add --from` flow:

```bash
npx uniweb@latest create test-project
cd test-project
npx uniweb@latest add foundation --from ../templates/marketing
```

Key testing points:
- Project scaffolds correctly with all expected files
- Foundation builds and produces `schema.json` with section type metadata
- Site builds and produces `site-content.json` with parsed content
- Content sections are in correct order
- Handlebars variables are properly substituted

## Releasing Templates

Templates are released via GitHub Releases. The release workflow is automated via GitHub Actions.

### Release Process

1. **Make your changes** to template directories

2. **Commit your changes**:
   ```bash
   git add .
   git commit -m "feat: add new component to marketing template"
   ```

3. **Bump the version** (this creates a git tag):
   ```bash
   pnpm version patch   # 0.7.0 → 0.7.1
   ```

4. **Push the commit and tag**:
   ```bash
   git push && git push --tags
   ```

5. **GitHub Actions automatically**:
   - Creates tarballs for each template (e.g., `marketing.tar.gz`)
   - Updates `manifest.json` with the new version
   - Creates a GitHub Release with all assets
   - Builds and deploys live demos to GitHub Pages

### What Gets Released

Each tarball contains only the template's content directory:
- `marketing.tar.gz` → `marketing/template.json`, `marketing/foundation/`, `marketing/site/`

The CLI downloads and extracts tarballs on demand when users run `create --template <name>`.

## Checklist for New Templates

- [ ] Create `<name>/template.json` with `name` (as in `manifest.json`) and `format: 2`
- [ ] Create `<name>/foundation/` with `main.js`, `styles.css`, and `sections/`
- [ ] Create `<name>/site/` with `site.yml.hbs`, pages, and layout
- [ ] Give the site its own `name`, a `description` and standard `tags` in `site.yml.hbs`
- [ ] Section types in `foundation/sections/` with components and optional `meta.js`
- [ ] Records? A data schema in `foundation/schemas/` for each kind, and the key that reads them typed in `meta.js`
- [ ] Add `.hbs` extension to files needing variable substitution
- [ ] Add the template to `manifest.json` — its `name`, `description` and `tags`
- [ ] If using `@uniweb/*` extras, declare them with `{{version "@uniweb/X"}}` in `template.json` `dependencies`
- [ ] If using a third-party package from `standard-deps.json`, match the canonical version
- [ ] A web app? Name the `engine` release it needs in `template.json`, and use the app on that release as a member and as its owner
- [ ] Test locally, from outside the clone: `npx uniweb@latest create test --template ./templates/<name>` → install → build
- [ ] Verify no structural files are included (no `package.json`, `vite.config.js`, etc.)
- [ ] Add the template to the table and the list in `README.md`
- [ ] Run `node lint.mjs` to verify everything is in sync
