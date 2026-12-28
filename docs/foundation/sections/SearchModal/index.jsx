import React, { useState, useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { Link, useWebsite, cn, useShortcutLabel, useSearch, isSearchEnabled } from '@uniweb/kit'

/**
 * SearchModal Component
 *
 * A modal search interface for documentation sites.
 * Uses kit's useSearch — nothing to install.
 *
 * Features:
 * - Keyboard navigation (↑↓ to navigate, Enter to select, Escape to close)
 * - Opened by a keyboard shortcut the Header binds with useShortcut
 * - Highlighted search matches
 * - The rest of the results, ten at a time
 * - Mobile-responsive
 * - Intent-based index preloading
 */
function SearchModal({ isOpen, onClose }) {
  const { website } = useWebsite()

  // Matches whatever the Header bound; rendered for the visitor's platform.
  const shortcutLabel = useShortcutLabel('mod+k')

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

  // Use portal to render at document body level, escaping any parent stacking contexts
  const modalContent = (
    <div className="fixed inset-0 z-[100] overflow-y-auto">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-section/50 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative min-h-screen flex items-start justify-center pt-[15vh] px-4">
        <div className="relative w-full max-w-2xl bg-section rounded-xl shadow-2xl border border-border">
          {/* Search Input */}
          <div className="flex items-center gap-3 px-4 py-3 border-b border-border">
            <SearchIcon className="w-5 h-5 text-subtle flex-shrink-0" />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value)
                search(e.target.value, { limit: 10 })
                setSelectedIndex(0)
                // What these words find is read from its top, wherever the list was.
                listRef.current?.scrollTo(0, 0)
              }}
              placeholder={searchEnabled ? "Search documentation..." : "Search not enabled"}
              disabled={!searchEnabled}
              className="flex-1 text-base outline-none placeholder:text-subtle disabled:opacity-50 bg-transparent"
            />
            {isLoading && (
              <div className="w-5 h-5 border-2 border-primary/30 border-t-primary rounded-full animate-spin flex-shrink-0" />
            )}
            <kbd className="hidden sm:inline-flex items-center px-2 py-1 text-xs text-subtle bg-muted rounded border border-border">
              ESC
            </kbd>
          </div>

          {/* Results */}
          {searchEnabled && query && (
            <div ref={listRef} className="max-h-[60vh] overflow-y-auto">
              {results.length === 0 && !isLoading ? (
                <div className="px-4 py-12 text-center text-subtle">
                  <p className="text-sm">{error ? "The search didn't answer" : `No results found for "${query}"`}</p>
                  <p className="text-xs mt-1 text-subtle">{error ? 'Try again in a moment' : 'Try different keywords'}</p>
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
                          : 'hover:bg-muted'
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
                          className="text-sm text-subtle line-clamp-2 [&>mark]:bg-warning-subtle [&>mark]:text-heading [&>mark]:px-0.5 [&>mark]:rounded"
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
                      className="block w-full px-4 py-3 text-sm font-medium text-link hover:bg-muted transition-colors disabled:opacity-50"
                    >
                      Show more results
                    </button>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Empty state when no query */}
          {searchEnabled && !query && (
            <div className="px-4 py-8 text-center text-subtle">
              <p className="text-sm">Start typing to search</p>
            </div>
          )}

          {/* Footer hint */}
          {searchEnabled && (
            <div className="flex items-center justify-between gap-4 px-4 py-2 border-t border-border text-xs text-subtle">
              <div className="flex items-center gap-4">
                <span className="flex items-center gap-1">
                  <kbd className="px-1.5 py-0.5 bg-muted rounded border border-border">↑</kbd>
                  <kbd className="px-1.5 py-0.5 bg-muted rounded border border-border">↓</kbd>
                  to navigate
                </span>
                <span className="flex items-center gap-1">
                  <kbd className="px-1.5 py-0.5 bg-muted rounded border border-border">↵</kbd>
                  to select
                </span>
              </div>
              <span className="hidden sm:flex items-center gap-1">
                <kbd className="px-1.5 py-0.5 bg-muted rounded border border-border">{shortcutLabel}</kbd>
                to search
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  )

  // Render via portal to escape parent stacking contexts
  // During SSR, render inline (portal target doesn't exist)
  if (typeof document === 'undefined') {
    return modalContent
  }

  return createPortal(modalContent, document.body)
}

/**
 * SearchButton Component
 *
 * A button that opens the search modal.
 * Shows Cmd/Ctrl+K keyboard shortcut hint.
 */
export function SearchButton({ onClick, onMouseEnter, onFocus, className, compact }) {
  const shortcutLabel = useShortcutLabel('mod+k')

  return (
    <button
      onClick={onClick}
      onMouseEnter={onMouseEnter}
      onFocus={onFocus}
      className={cn(
        'flex items-center gap-2 text-subtle hover:text-body transition-colors',
        compact
          ? 'p-2 hover:bg-muted rounded-md'
          : 'px-3 py-1.5 bg-muted hover:bg-card rounded-lg',
        className
      )}
      aria-label="Search documentation"
    >
      <SearchIcon className="w-4 h-4" />
      {!compact && (
        <>
          <span className="hidden sm:inline text-sm">Search</span>
          <kbd className="hidden lg:inline-flex items-center gap-0.5 px-1.5 py-0.5 text-xs text-subtle bg-section rounded border border-border">
            {shortcutLabel}
          </kbd>
        </>
      )}
    </button>
  )
}

// Search icon
const SearchIcon = ({ className }) => (
  <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
  </svg>
)

export default SearchModal
