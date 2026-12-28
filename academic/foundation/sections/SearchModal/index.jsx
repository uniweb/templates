import React, { useState, useEffect, useRef } from 'react'
import { Link, useWebsite, cn, useShortcutLabel, useSearch, isSearchEnabled } from '@uniweb/kit'

/**
 * SearchModal Component
 *
 * A modal search interface for academic sites.
 * Uses kit's useSearch — nothing to install.
 *
 * Features:
 * - Keyboard navigation (↑↓ to navigate, Enter to select, Escape to close)
 * - Opened by a keyboard shortcut the Navbar binds with useShortcut
 * - Highlighted search matches
 * - The rest of the results, eight at a time
 * - Mobile-responsive
 * - Intent-based index preloading (via useSearchPrefetch hook)
 */
function SearchModal({ isOpen, onClose }) {
  const { website } = useWebsite()

  // Nothing is preloaded here: the parent does it, with useSearchPrefetch
  const { query: search, clear, results, isLoading, error, next, more, loadingMore } = useSearch(website)
  const [query, setQuery] = useState('')
  const [selectedIndex, setSelectedIndex] = useState(0)

  const inputRef = useRef(null)
  const listRef = useRef(null)

  // Focus input when modal opens
  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus()
      setQuery('')
      clear()
      setSelectedIndex(0)
    }
  }, [isOpen])

  // Keyboard navigation
  useEffect(() => {
    if (!isOpen) return

    const resultAt = (index) => listRef.current?.querySelector(`[data-result="${index}"]`)
    const select = (index) => {
      setSelectedIndex(index)
      resultAt(index)?.scrollIntoView({ block: 'nearest' })
    }

    const handleKeyDown = (e) => {
      switch (e.key) {
        case 'ArrowDown':
          e.preventDefault()
          // Past the last one, the ones after it are asked for.
          if (selectedIndex < results.length - 1) select(selectedIndex + 1)
          else more()
          break
        case 'ArrowUp':
          e.preventDefault()
          if (selectedIndex > 0) select(selectedIndex - 1)
          break
        case 'Enter':
          // On a link or a button, Enter is that one's own.
          if (e.target !== inputRef.current) return
          e.preventDefault()
          // Through its link, so the language and the site's base path apply as on a click.
          resultAt(selectedIndex)?.click()
          break
        case 'Escape':
          e.preventDefault()
          onClose()
          break
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, results, more, selectedIndex, onClose])

  if (!isOpen) return null

  const searchEnabled = isSearchEnabled()

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative min-h-screen flex items-start justify-center pt-[10vh] px-4">
        <div className="relative w-full max-w-xl bg-section rounded-xl shadow-2xl">
          {/* Search Input */}
          <div className="flex items-center gap-3 px-4 py-3 border-b border-border">
            <SearchIcon className="w-5 h-5 text-subtle" />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value)
                search(e.target.value, { limit: 8 })
                setSelectedIndex(0)
                // What these words find is read from its top, wherever the list was.
                listRef.current?.scrollTo(0, 0)
              }}
              placeholder={searchEnabled ? "Search..." : "Search not enabled"}
              disabled={!searchEnabled}
              className="flex-1 text-lg outline-none bg-transparent text-heading placeholder:text-subtle disabled:opacity-50"
            />
            {isLoading && (
              <div className="w-5 h-5 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
            )}
            <kbd className="hidden sm:inline-flex items-center px-2 py-1 text-xs text-subtle bg-muted rounded">
              ESC
            </kbd>
          </div>

          {/* Results */}
          {searchEnabled && query && (
            <div ref={listRef} className="max-h-[60vh] overflow-y-auto">
              {results.length === 0 && !isLoading ? (
                <div className="px-4 py-8 text-center text-subtle">
                  {error ? "The search didn't answer. Try again in a moment." : `No results found for "${query}"`}
                </div>
              ) : (
                <div className="py-2">
                  {results.map((result, index) => (
                    <Link
                      data-result={index}
                      key={result.id}
                      href={result.href}
                      onClick={onClose}
                      // Not on entering: a list that scrolls under a mouse at rest would take the arrow keys' choice
                      onMouseMove={() => setSelectedIndex(index)}
                      className={cn(
                        'block px-4 py-3 transition-colors',
                        index === selectedIndex
                          ? 'bg-primary/5'
                          : 'hover:bg-card'
                      )}
                    >
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-sm font-medium text-heading">
                          {result.title}
                        </span>
                      </div>
                      {result.pageTitle && result.type === 'section' && (
                        <div className="text-xs text-subtle mb-1">
                          in {result.pageTitle}
                        </div>
                      )}
                      {result.snippetHtml && (
                        <p
                          className="text-sm text-body line-clamp-2 [&>mark]:bg-yellow-200 [&>mark]:text-heading"
                          dangerouslySetInnerHTML={{ __html: result.snippetHtml }}
                        />
                      )}
                    </Link>
                  ))}
                  {next && (
                    <button
                      type="button"
                      onClick={more}
                      disabled={loadingMore}
                      className="block w-full px-4 py-3 text-sm font-medium text-link hover:bg-card transition-colors disabled:opacity-50"
                    >
                      Show more results
                    </button>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Footer hint */}
          {searchEnabled && (
            <div className="flex items-center gap-4 px-4 py-2 border-t border-border text-xs text-subtle">
              <span className="flex items-center gap-1">
                <kbd className="px-1.5 py-0.5 bg-muted rounded">↑</kbd>
                <kbd className="px-1.5 py-0.5 bg-muted rounded">↓</kbd>
                to navigate
              </span>
              <span className="flex items-center gap-1">
                <kbd className="px-1.5 py-0.5 bg-muted rounded">↵</kbd>
                to select
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

/**
 * SearchButton Component
 *
 * A button that opens the search modal.
 * Shows Cmd/Ctrl+K keyboard shortcut hint.
 * Accepts onMouseEnter/onFocus for intent-based preloading.
 */
export function SearchButton({ onClick, onMouseEnter, onFocus, className }) {
  const shortcutLabel = useShortcutLabel('mod+k')

  return (
    <button
      onClick={onClick}
      onMouseEnter={onMouseEnter}
      onFocus={onFocus}
      className={cn(
        'flex items-center gap-2 px-3 py-1.5 text-sm text-subtle bg-muted hover:bg-secondary-hover rounded-lg transition-colors',
        className
      )}
      aria-label="Search"
    >
      <SearchIcon className="w-4 h-4" />
      <span className="hidden sm:inline">Search</span>
      <kbd className="hidden md:inline-flex items-center gap-0.5 px-1.5 py-0.5 text-xs text-subtle bg-section rounded border border-border">
        {shortcutLabel}
      </kbd>
    </button>
  )
}

// Re-export the shortcut primitives so a foundation file that already imports
// from this module doesn't need a second import line.
export { useShortcut, useShortcutLabel } from '@uniweb/kit'

// Search icon
const SearchIcon = ({ className }) => (
  <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
  </svg>
)

export { SearchModal }
export default SearchModal
