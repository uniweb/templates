import { useRef } from 'react'
import { useReadingDepth, Article as ArticleBody, DateText } from '@uniweb/kit'

/**
 * The body without a first heading that only repeats the article's title.
 *
 * A markdown article often opens with `# Its title`, and this section already
 * prints the title above the body — so a heading whose text is the title, at the
 * very start, is left out. Any other heading stays.
 */
function withoutRepeatedTitle(doc, title) {
  const first = doc?.content?.[0]
  if (!title || first?.type !== 'heading') return doc
  const text = (first.content || []).map((node) => node.text || '').join('').trim()
  return text === String(title).trim() ? { ...doc, content: doc.content.slice(1) } : doc
}

/**
 * Article Component
 *
 * Renders a full article: content.data.article, one record, whole. Used on a parametric
 * page ([slug]) — one URL for each article of the parent page's query —
 * where it receives the article its URL names.
 *
 * Uses kit's Article component for the body content rendering.
 *
 * Reports `read_depth` through the article's own box. Only a foundation knows
 * a section is long-form reading, which is why the hook is opt-in — and with no
 * tracking destination configured it is a silent no-op that costs the site
 * nothing. It measures THIS element, not the page, so the number keeps meaning
 * the same thing when the page around it changes.
 */
function Article({ content, params, block }) {
  const article = content.data.article
  const { showImage, showDate, showTags } = params
  const bodyRef = useRef(null)
  useReadingDepth({ ref: bodyRef, block })

  if (!article) {
    return (
      <div className="py-16 px-4">
        <div className="max-w-3xl mx-auto text-center text-subtle">
          No article data available.
        </div>
      </div>
    )
  }

  // The article whole, as stored — a key per section, the same on a static site
  // and a hosted one: the card in `brief`, and the body in `body`, whose `content`
  // is the markdown body as ProseMirror JSON.
  const { title, excerpt, date, image, tags } = article.brief || {}
  const articleContent = article.body?.content

  return (
    <article ref={bodyRef} className="py-16 px-4">
      <div className="max-w-3xl mx-auto">
        {/* Header */}
        <header className="mb-8">
          {/* Tags */}
          {showTags && tags && tags.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-4">
              {tags.map((tag, i) => (
                <span
                  key={i}
                  className="px-3 py-1 text-sm bg-primary-100 text-primary-700 rounded-full"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}

          {/* Title */}
          <h1 className="text-4xl font-bold text-heading mb-4">{title}</h1>

          {/* Excerpt */}
          {excerpt && (
            <p className="text-xl text-subtle mb-6">{excerpt}</p>
          )}

          {/* Date */}
          {showDate && date && (
            <div className="text-subtle">
              <DateText value={date} />
            </div>
          )}
        </header>

        {/* Featured Image */}
        {showImage && image && (
          <div className="mb-8">
            <img
              src={image}
              alt={title}
              className="w-full h-64 md:h-96 object-cover rounded-xl"
            />
          </div>
        )}

        {/* Body Content - rendered from ProseMirror JSON */}
        {articleContent && (
          <ArticleBody content={withoutRepeatedTitle(articleContent, title)} />
        )}
      </div>
    </article>
  )
}

export default Article
