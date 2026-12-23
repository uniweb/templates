#!/usr/bin/env node

/**
 * Template registry lint
 *
 * Validates every template against the registry files at this repo's
 * root. Runs in CI and can be run locally with `node lint.mjs`.
 *
 * Checks:
 *   - Every folder with template.json is listed in manifest.json
 *   - Every manifest entry has a folder with template.json
 *   - @uniweb/* dependencies in template.json use {{version "X"}} helper
 *   - Third-party dependencies match standard-deps.json when listed — and,
 *     as a warning, one declared by two templates is suggested for it
 *   - A template with a sample site gives it a name, a description and tags,
 *     which is what a site card shows
 *   - A template whose site asks for a backend names the engine release it needs
 *   - template.json says how to scaffold; the listing is manifest.json's
 *   - No foundation writes a component inside a string
 *   - No section registers one format twice, which loses the first
 *   - A language link is a <Link reload>, which keeps the site's base
 *   - A section's background is in the theme's words, not CSS
 *   - README.md's table has a row for every template
 *   - Links in this repo's own docs stay in this repo
 */

import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join, resolve, sep } from 'node:path'

const ROOT = dirname(fileURLToPath(import.meta.url))

function readJson(path, fallback = null) {
  if (!existsSync(path)) return fallback
  try {
    return JSON.parse(readFileSync(path, 'utf8'))
  } catch {
    return fallback
  }
}

const manifest = readJson(join(ROOT, 'manifest.json'), { templates: {} })
const standardDeps = readJson(join(ROOT, 'standard-deps.json'), {})

const templateNames = Object.keys(manifest.templates || {})
const errors = []
// Suggestions: printed, never failing.
const warnings = []

const folderNames = readdirSync(ROOT, { withFileTypes: true })
  .filter((e) => e.isDirectory())
  .filter((e) => !e.name.startsWith('.') && !e.name.startsWith('_'))
  .filter((e) => !['node_modules'].includes(e.name))
  .filter((e) => existsSync(join(ROOT, e.name, 'template.json')))
  .map((e) => e.name)

// Manifest <-> folders
for (const name of templateNames) {
  const folder = join(ROOT, name)
  if (!existsSync(folder) || !statSync(folder).isDirectory()) {
    errors.push(`"${name}" listed in manifest.json but ${name}/ folder does not exist`)
  } else if (!existsSync(join(folder, 'template.json'))) {
    errors.push(`${name}/ exists but has no template.json`)
  }
}
for (const name of folderNames) {
  if (!templateNames.includes(name)) {
    errors.push(`${name}/ contains a template.json but "${name}" is not in manifest.json`)
  }
}

// Dependency conventions
const thirdPartyUses = {} // depName → [{ template, version }]
for (const name of templateNames) {
  const tpl = readJson(join(ROOT, name, 'template.json'), null)
  if (!tpl || !tpl.dependencies) continue
  for (const [pkgType, deps] of Object.entries(tpl.dependencies)) {
    if (!deps || typeof deps !== 'object') continue
    for (const [depName, value] of Object.entries(deps)) {
      const v = String(value)
      if (depName.startsWith('@uniweb/')) {
        if (!v.includes('{{version')) {
          errors.push(
            `${name}/template.json (${pkgType}): "${depName}" = "${v}" must use {{version "${depName}"}} helper`
          )
        }
        continue
      }
      if (!thirdPartyUses[depName]) thirdPartyUses[depName] = []
      thirdPartyUses[depName].push({ template: name, version: v })
      if (depName in standardDeps && v !== standardDeps[depName]) {
        errors.push(
          `${name}/template.json (${pkgType}): "${depName}" = "${v}" differs from standard-deps.json ("${standardDeps[depName]}")`
        )
      }
    }
  }
}

// A third-party package two templates declare, and standard-deps.json does not
// list, has a version nothing keeps the same in both: suggest listing it.
for (const [depName, uses] of Object.entries(thirdPartyUses)) {
  if (uses.length < 2 || depName in standardDeps) continue
  const versions = [...new Set(uses.map((u) => u.version))]
  warnings.push(
    `"${depName}" appears in ${uses.length} templates (${uses.map((u) => u.template).join(', ')}); ` +
      `consider adding it to standard-deps.json (${versions.length > 1 ? `versions differ: ${versions.join(', ')}` : `all ${versions[0]}`})`
  )
}

// template.json says how to scaffold; the listing is manifest.json's
//
// A template's name, description and tags were kept in both files, and by
// 2026-10-08 they disagreed in fifteen of sixteen templates. manifest.json holds
// the listing — the `create` picker, `uniweb template list` and the release
// notes read it. template.json keeps what the scaffold reads, `name` included:
// every CLI's validator requires one, so it must be the manifest's.
for (const name of templateNames) {
  const tpl = readJson(join(ROOT, name, 'template.json'), null)
  if (!tpl) continue
  const listed = manifest.templates[name]?.name
  if (tpl.name !== listed) {
    errors.push(`${name}/template.json: name "${tpl.name}" differs from manifest.json ("${listed}")`)
  }
  for (const key of ['description', 'tags']) {
    if (key in tpl) {
      errors.push(`${name}/template.json: "${key}" belongs in manifest.json, where the listing is read`)
    }
  }
  for (const key of ['compatible', 'uniweb']) {
    if (key in tpl) {
      errors.push(
        `${name}/template.json: "${key}" is not read — a CLI downloads the templates release it was published with`
      )
    }
  }
}

// A package folder keeps its code at its root
//
// The CLI copies a foundation's or an extension's folder over the package it
// scaffolds, as it is: main.js, sections/ and styles.css at the root. A folder
// keeping them under src/ — the v0.7 layout — lands as src/ beside the scaffold's
// own empty sections/, and the build finds no section types. Measured
// 2026-10-08: extensions/effects/ was still nested, and since uniweb 0.88.0 stopped
// unwrapping it, every project made from `extensions` failed to build.
for (const name of templateNames) {
  const tpl = readJson(join(ROOT, name, 'template.json'), null)
  if (!tpl) continue
  const codeFolders = tpl.packages
    ? tpl.packages.filter((p) => p.type === 'foundation' || p.type === 'extension').map((p) => p.name)
    : ['foundation']
  for (const folder of codeFolders) {
    for (const file of ['main.js', 'foundation.js']) {
      if (existsSync(join(ROOT, name, folder, 'src', file))) {
        errors.push(`${name}/${folder}/ keeps its code in src/ — move src/'s contents up into ${folder}/`)
      }
    }
  }
}

// A site's content does not show the project's folder name
//
// `{{projectName}}` is the folder `create` was given — `my-site`. Seven headers and
// footers showed it until 2026-10-08: every site made from those templates was
// titled after a folder, and a template pushed to a backend handed its folder's
// name to every site cloned from it. A site's name is `name` in its site.yml,
// which a header shows (`website.name`) when it has no title of its own.
function filesUnder(dir) {
  if (!existsSync(dir)) return []
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? filesUnder(join(dir, e.name)) : [join(dir, e.name)]
  )
}
for (const name of templateNames) {
  for (const file of filesUnder(join(ROOT, name, 'site'))) {
    if (!/\.(hbs|md|ya?ml)$/.test(file)) continue
    if (readFileSync(file, 'utf8').includes('{{projectName}}')) {
      errors.push(
        `${file.slice(ROOT.length + 1)}: shows {{projectName}}, the project's folder name — let the site's name show (site.yml \`name\`)`
      )
    }
  }
}

// A component written inside a string is not a component: it reaches a page as a tag the browser
// doesn't know, which shows nothing, so a footer's `© ${year} $<Span text={name} />` read "© 2026 $."
// A content field goes into a string as it is (`${name}`), for a component to render as HTML.
for (const name of templateNames) {
  for (const file of filesUnder(join(ROOT, name, 'foundation'))) {
    if (!/\.jsx$/.test(file)) continue
    if (/\$<[A-Z]/.test(readFileSync(file, 'utf8'))) {
      errors.push(`${file.slice(ROOT.length + 1)}: a component written inside a string — put the content field in the string as \${field}`)
    }
  }
}

// A block holds one registration per format, so a second useDocumentOutput for the same format
// replaces the first and says nothing: business-docs lost its Records sheet that way, from the day
// it was written. Several sheets are one registration, an array. A different `role` is its own.
for (const name of templateNames) {
  for (const file of filesUnder(join(ROOT, name, 'foundation'))) {
    if (!/\.jsx$/.test(file)) continue
    const text = readFileSync(file, 'utf8')
    if (/\brole:/.test(text)) continue
    const formats = [...text.matchAll(/useDocumentOutput\(\s*\w+,\s*'(\w+)'/g)].map((m) => m[1])
    for (const format of new Set(formats.filter((f, i) => formats.indexOf(f) !== i))) {
      errors.push(`${file.slice(ROOT.length + 1)}: registers '${format}' twice, and the second replaces the first — for several sheets, register one array`)
    }
  }
}

// A plain <a> doesn't take the site's `base:`, so a language link written as one led out of the site:
// `/es/guide`, not `/handbook/es/guide`, on docs and academic. `<Link reload>` does.
for (const name of templateNames) {
  for (const file of filesUnder(join(ROOT, name, 'foundation'))) {
    if (!/\.jsx$/.test(file)) continue
    if (/<a\b[^<>]*href=\{[^}]*getLocaleUrl/.test(readFileSync(file, 'utf8'))) {
      errors.push(`${file.slice(ROOT.length + 1)}: a language link as a plain <a>, which loses the site's base — use <Link reload>`)
    }
  }
}

// A section's background is in the theme's words. Its color, a gradient's ends and an overlay's take
// a palette shade (`primary-600`) or a token (`muted`), so they follow the palette and the scheme, and
// the app's form can edit them; a CSS value (`var(--primary-600)`, `linear-gradient(…)`) it can only
// carry. Templates are what agents copy, and until 2026-11-28 four sections here wrote CSS.
for (const name of templateNames) {
  for (const file of filesUnder(join(ROOT, name, 'site'))) {
    if (!/\.md$/.test(file) || !/[\\/](pages|layout)[\\/]/.test(file)) continue
    const frontmatter = readFileSync(file, 'utf8').match(/^---\n([\s\S]*?)\n---/)?.[1]
    if (!frontmatter) continue
    let inBackground = false
    for (const line of frontmatter.split('\n')) {
      if (/^background:/.test(line)) inBackground = true
      else if (/^\S/.test(line)) inBackground = false
      if (inBackground && /var\(--|-gradient\(|rgba?\(/.test(line)) {
        errors.push(`${file.slice(ROOT.length + 1)}: a background in CSS (${line.trim()}) — write it in the theme's words: primary-600, or gradient: { start: primary-800, end: primary-950, angle: 135 }`)
      }
    }
  }
}

// README.md's table has a row for every template
//
// It listed eight of sixteen until 2026-10-08: nothing failed when a template
// was added without one.
const readme = existsSync(join(ROOT, 'README.md')) ? readFileSync(join(ROOT, 'README.md'), 'utf8') : ''
for (const name of templateNames) {
  if (!new RegExp(`^\\| ${name} \\|`, 'm').test(readme)) {
    errors.push(`README.md: the templates table has no row for "${name}"`)
  }
}

// Links in this repo's own docs stay in this repo
//
// The repo is published on its own, so a relative link that climbs out of it
// (`../../unipress/…`) points at a sibling checkout no reader has: link a public
// URL. Code is skipped, and so is a site's content (pages, records, layout),
// whose paths the site build resolves.
const docFiles = ['README.md', 'creating-templates.md', ...templateNames.map((n) => `${n}/README.md`)]
for (const file of docFiles.filter((f) => existsSync(join(ROOT, f)))) {
  const prose = readFileSync(join(ROOT, file), 'utf8')
    .replace(/```[\s\S]*?```/g, '')
    .replace(/`[^`\n]*`/g, '')
  for (const [, target] of prose.matchAll(/\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g)) {
    // A URL, an anchor, a site-root path, an @Component inset
    if (/^(?:[a-z][a-z0-9+.-]*:|#|\/|@)/i.test(target)) continue
    const path = target.split('#')[0]
    if (!path) continue
    const at = resolve(dirname(join(ROOT, file)), decodeURI(path))
    if (!at.startsWith(ROOT + sep)) {
      errors.push(`${file}: link "${target}" leaves this repo — link a public URL instead`)
    } else if (!existsSync(at)) {
      errors.push(`${file}: link "${target}" points at nothing in this repo`)
    }
  }
}

// Site card: name, description, tags
//
// An app that offers a template shows it as a card read from the sample site's
// own site.yml — `name` is the title and the default name of a site made from
// it, `description` the line under it, `tags` its categories. A `{{projectName}}`
// placeholder would name every site after its project folder instead.
//
// Tags must be standard ids from `@uniweb/schemas/site-tags`. This lint runs
// with nothing installed, so it checks their form here, not the vocabulary.
const topLevelLine = (text, key) => text.match(new RegExp(`^${key}:(.*)$`, 'm'))?.[1]?.trim()
for (const name of templateNames) {
  const siteDir = join(ROOT, name, 'site')
  if (!existsSync(siteDir)) continue
  const file = ['site.yml.hbs', 'site.yml'].map((f) => join(siteDir, f)).find(existsSync)
  if (!file) {
    errors.push(`${name}/site has no site.yml`)
    continue
  }
  const text = readFileSync(file, 'utf8')
  // Its foundation is code for an Application Engine, and an older engine can lack what the code uses.
  // With the release named, that engine refuses the foundation and says which one it needs; with none,
  // `app` met one that refused its blueprint alone, and signed members in to an app that saved nothing.
  const services = text.match(/^services:[^\S\n]*(?:#.*)?\n((?:[^\S\n]+.*\n|[^\S\n]*\n|#.*\n)*)/m)?.[1] ?? ''
  if (/^\s+backend:\s*(?!false\b)\S/m.test(services)) {
    const { engine } = readJson(join(ROOT, name, 'template.json'), {})
    if (typeof engine !== 'string' || !/^\d+\.\d+$/.test(engine)) {
      errors.push(`${name}/template.json: the site asks for \`backend\`, so "engine" names the oldest Application Engine release the template was tried on, as a string: "1.12"`)
    }
  }
  for (const key of ['name', 'description']) {
    const value = topLevelLine(text, key)
    if (!value) errors.push(`${name}/site: site.yml needs a \`${key}:\` for the site card`)
    else if (value.includes('{{')) errors.push(`${name}/site: \`${key}:\` is a placeholder — give the template its own`)
  }
  const tags = topLevelLine(text, 'tags')
  const list = tags?.match(/^\[(.*)\]$/)?.[1]
  const ids = list?.split(',').map((t) => t.trim().replace(/^['"]|['"]$/g, '')).filter(Boolean)
  if (!ids?.length) {
    errors.push(`${name}/site: site.yml needs \`tags: [id, …]\` (standard ids from @uniweb/schemas/site-tags)`)
  } else {
    for (const id of ids) {
      if (!/^[a-z][a-z0-9]*(-[a-z0-9]+)*$/.test(id)) errors.push(`${name}/site: tag "${id}" is not a kebab-case id`)
    }
  }
}

if (warnings.length > 0) {
  console.log('Template lint warnings:')
  for (const w of warnings) console.log(`  ! ${w}`)
  console.log('')
}

if (errors.length > 0) {
  console.error('Template lint errors:')
  for (const e of errors) console.error(`  x ${e}`)
  console.error('')
  console.error(`${errors.length} error(s) found`)
  process.exit(1)
}

console.log(
  `All templates valid (${templateNames.length} checked${warnings.length ? `, ${warnings.length} warning(s)` : ''})`
)
