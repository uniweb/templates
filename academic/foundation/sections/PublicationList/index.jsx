import React, { useState, useMemo } from 'react'
import { cn, Link, H2, H3, P, stripTags } from '@uniweb/kit'
import { formatReference, CiteButton, DoiLink, AuthorList } from '@uniweb/scholar'
import apa from '@uniweb/scholar/styles/apa'
import chicago from '@uniweb/scholar/styles/chicago'
import ieee from '@uniweb/scholar/styles/ieee'
import mla from '@uniweb/scholar/styles/mla'

// The styles `citationStyle` names. `detailed` is none of them: it is this section's own layout.
const STYLES = { apa, mla, chicago, ieee }

/**
 * PublicationList Component
 *
 * Display academic publications with proper citation formatting.
 * Supports filtering by year, type, and keyword search.
 * Uses @uniweb/scholar for professional citation formatting.
 *
 * Each item (content group) represents a publication:
 * - H3: Publication title
 * - First paragraph: Authors
 * - Second paragraph: Venue (journal/conference name)
 * - Third paragraph: Year
 * - Fourth paragraph (optional): DOI
 * - Links: PDF, code, etc.
 */

const PUBLICATION_TYPES = {
  journal: { label: 'Journal Article', color: 'var(--pub-journal, #3b82f6)' },
  conference: { label: 'Conference Paper', color: 'var(--pub-conference, #8b5cf6)' },
  book: { label: 'Book/Chapter', color: 'var(--pub-book, #f59e0b)' },
  preprint: { label: 'Preprint', color: 'var(--pub-preprint, #6b7280)' },
}

function parsePublication(item) {
  const { title, pretitle, links = [] } = item || {}
  // These are split and passed on as data, so they are read as text: a content field is an HTML string.
  const paragraphs = (item?.paragraphs || []).map(stripTags)

  // Parse authors into structured format if possible
  const authorsStr = paragraphs[0] || ''
  const authors = authorsStr
    .split(/,\s*(?:and\s+)?|(?:\s+and\s+)/)
    .filter(Boolean)
    .map((name) => {
      const parts = name.trim().split(/\s+/)
      if (parts.length === 1) {
        return { family: parts[0], given: '' }
      }
      // Assume "First Last" format
      return {
        given: parts.slice(0, -1).join(' '),
        family: parts[parts.length - 1],
      }
    })

  return {
    id: stripTags(title).toLowerCase().replace(/\s+/g, '-').slice(0, 30) || 'pub',
    title,
    authors,
    authorsStr,
    journal: paragraphs[1] || '',
    venue: paragraphs[1] || '',
    year: parseInt(paragraphs[2], 10) || paragraphs[2] || '',
    doi: paragraphs[3] || '',
    type: pretitle || 'journal',
    links,
  }
}

function PublicationCard({ pub, citationStyle, showType, showCiteButton }) {
  const typeInfo = PUBLICATION_TYPES[pub.type] || PUBLICATION_TYPES.journal

  // Build publication object for scholar formatters
  const scholarPub = useMemo(
    () => ({
      id: pub.id,
      type: pub.type === 'conference' ? 'inproceedings' : pub.type,
      title: stripTags(pub.title),
      authors: pub.authors,
      journal: pub.journal,
      year: pub.year,
      doi: pub.doi,
    }),
    [pub]
  )

  // Format citation using scholar
  const style = STYLES[citationStyle]
  const formattedCitation = useMemo(
    () => (style ? formatReference(scholarPub, { style }) : null),
    [scholarPub, style]
  )

  return (
    <article className="py-4 border-b border-border last:border-b-0">
      <div className="flex gap-4">
        {showType && (
          <div className="flex-shrink-0 pt-1">
            <span
              className="inline-block w-2 h-2 rounded-full"
              style={{ backgroundColor: typeInfo.color }}
              title={typeInfo.label}
            />
          </div>
        )}

        <div className="flex-1 min-w-0">
          {formattedCitation ? (
            // Scholar-formatted citation (APA, MLA, Chicago, IEEE)
            <div
              className="citation text-body leading-relaxed"
              dangerouslySetInnerHTML={{ __html: formattedCitation.html }}
            />
          ) : (
            // Detailed format (title prominent)
            <>
              <H3 text={pub.title} className="text-lg font-semibold text-heading mb-1" />
              {pub.authors.length > 0 && (
                <p className="text-body mb-1">
                  <AuthorList authors={pub.authors} style="apa" />
                </p>
              )}
              <div className="flex flex-wrap items-center gap-2 text-sm text-subtle">
                {pub.venue && <span className="italic">{pub.venue}</span>}
                {pub.venue && pub.year && <span>•</span>}
                {pub.year && <span>{pub.year}</span>}
              </div>
            </>
          )}

          {/* Links row: DOI, PDF, etc. */}
          <div className="flex flex-wrap items-center gap-2 mt-2">
            {pub.doi && <DoiLink doi={pub.doi} format="label" />}

            {pub.links
              .filter((link) => link.href && !link.href.includes('doi.org'))
              .map((link, i) => (
                <Link
                  key={i}
                  href={link.href}
                  className="text-sm text-subtle hover:text-primary transition-colors"
                >
                  {link.label}
                </Link>
              ))}

            {showCiteButton && (
              <CiteButton
                publication={scholarPub}
                styles={[apa, mla, chicago, 'bibtex']}
                label="Cite"
              />
            )}
          </div>
        </div>
      </div>
    </article>
  )
}

function PublicationList({ content, params }) {
  const { title, paragraphs = [] } = content || {}
  const {
    citationStyle = 'detailed',
    groupBy = 'none',
    showType = true,
    showSearch = false,
    showCiteButton = true,
    limit = 0,
  } = params || {}

  const [searchQuery, setSearchQuery] = useState('')
  const [typeFilter, setTypeFilter] = useState(null) // null = show all

  const publications = useMemo(() => {
    // Publications come from content.items (semantic groups parsed from markdown)
    return (content.items || []).map(parsePublication)
  }, [content.items])

  // Filter by search and type
  const filtered = useMemo(() => {
    let result = publications
    if (typeFilter) {
      result = result.filter((pub) => pub.type === typeFilter)
    }
    if (searchQuery) {
      const q = searchQuery.toLowerCase()
      result = result.filter(
        (pub) =>
          pub.title?.toLowerCase().includes(q) ||
          pub.authorsStr?.toLowerCase().includes(q) ||
          pub.venue?.toLowerCase().includes(q)
      )
    }
    return result
  }, [publications, searchQuery, typeFilter])

  // Apply limit
  const displayed = limit > 0 ? filtered.slice(0, limit) : filtered

  // Group by year if requested
  const grouped = useMemo(() => {
    if (groupBy !== 'year') return { '': displayed }
    return displayed.reduce((acc, pub) => {
      const key = pub.year || 'Unknown'
      if (!acc[key]) acc[key] = []
      acc[key].push(pub)
      return acc
    }, {})
  }, [displayed, groupBy])

  // Sort groups by year (descending)
  const sortedGroups = Object.keys(grouped).sort((a, b) => {
    if (a === 'Unknown') return 1
    if (b === 'Unknown') return -1
    return parseInt(b) - parseInt(a)
  })

  return (
    <section className="py-12 px-6">
      <div className="max-w-4xl mx-auto">
        {(title || paragraphs[0]) && (
          <div className="mb-8">
            {title && (
              <H2 text={title} className="text-2xl font-bold text-heading mb-2" />
            )}
            {paragraphs[0] && (
              <P text={paragraphs[0]} className="text-body" />
            )}
          </div>
        )}

        {showSearch && (
          <div className="mb-6">
            <input
              type="text"
              placeholder="Search publications..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full px-4 py-2 border border-border rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none bg-transparent text-heading"
            />
          </div>
        )}

        {showType && (
          <div className="flex flex-wrap gap-2 mb-6 text-sm">
            <button
              type="button"
              onClick={() => setTypeFilter(null)}
              className={cn(
                'flex items-center gap-1.5 px-2.5 py-1 rounded-full transition-colors cursor-pointer',
                typeFilter === null
                  ? 'bg-heading text-primary-foreground'
                  : 'text-subtle hover:text-heading hover:bg-card'
              )}
            >
              All
            </button>
            {Object.entries(PUBLICATION_TYPES).map(([key, { label, color }]) => (
              <button
                key={key}
                type="button"
                onClick={() => setTypeFilter(typeFilter === key ? null : key)}
                className={cn(
                  'flex items-center gap-1.5 px-2.5 py-1 rounded-full transition-colors cursor-pointer',
                  typeFilter === key
                    ? 'bg-card text-heading ring-1 ring-border'
                    : 'text-subtle hover:text-heading hover:bg-card'
                )}
              >
                <span
                  className="w-2 h-2 rounded-full flex-shrink-0"
                  style={{ backgroundColor: color }}
                />
                {label}
              </button>
            ))}
          </div>
        )}

        {sortedGroups.map((group) => (
          <div key={group} className="mb-8 last:mb-0">
            {group && groupBy === 'year' && (
              <h3 className="text-lg font-semibold text-body mb-4 pb-2 border-b border-border">
                {group}
              </h3>
            )}
            <div>
              {grouped[group].map((pub, i) => (
                <PublicationCard
                  key={pub.id + i}
                  pub={pub}
                  citationStyle={citationStyle}
                  showType={showType}
                  showCiteButton={showCiteButton}
                />
              ))}
            </div>
          </div>
        ))}

        {displayed.length === 0 && (
          <p className="text-subtle text-center py-8">
            No publications found.
          </p>
        )}
      </div>
    </section>
  )
}

export default PublicationList
