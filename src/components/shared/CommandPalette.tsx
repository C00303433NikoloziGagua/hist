import { useState, useEffect, useRef, useMemo } from 'react'

type CommandItem = {
  id: string
  title: string
  section: string
  hint?: string
  action: () => void
}

type CommandPaletteProps = {
  isOpen: boolean
  onClose: () => void
  items: CommandItem[]
}

export function CommandPalette({ isOpen, onClose, items }: CommandPaletteProps) {
  const [query, setQuery] = useState('')
  const [selectedIndex, setSelectedIndex] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)

  const filteredItems = useMemo(() => {
    if (!query.trim()) return items
    const lowerQuery = query.toLowerCase()
    return items.filter(
      (item) =>
        item.title.toLowerCase().includes(lowerQuery) ||
        item.section.toLowerCase().includes(lowerQuery) ||
        (item.hint && item.hint.toLowerCase().includes(lowerQuery))
    )
  }, [items, query])

  const groupedItems = useMemo(() => {
    const groups: Record<string, CommandItem[]> = {}
    filteredItems.forEach((item) => {
      if (!groups[item.section]) groups[item.section] = []
      groups[item.section].push(item)
    })
    return groups
  }, [filteredItems])

  useEffect(() => {
    if (isOpen) {
      setQuery('')
      setSelectedIndex(0)
      setTimeout(() => inputRef.current?.focus(), 50)
    }
  }, [isOpen])

  useEffect(() => { setSelectedIndex(0) }, [query])

  const handleKeyDown = (e: React.KeyboardEvent) => {
    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault()
        setSelectedIndex((prev) => prev < filteredItems.length - 1 ? prev + 1 : 0)
        break
      case 'ArrowUp':
        e.preventDefault()
        setSelectedIndex((prev) => prev > 0 ? prev - 1 : filteredItems.length - 1)
        break
      case 'Enter':
        e.preventDefault()
        if (filteredItems[selectedIndex]) {
          filteredItems[selectedIndex].action()
          onClose()
        }
        break
      case 'Escape':
        e.preventDefault()
        onClose()
        break
    }
  }

  if (!isOpen) return null
  let currentIndex = 0

  return (
    <div
      className="command-palette-scrim"
      onClick={(e) => { if (e.target === e.currentTarget) onClose() }}
    >
      <div className="command-palette">
        <input
          ref={inputRef}
          type="text"
          className="command-input"
          placeholder="Search nodes by title, kind, or range..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={handleKeyDown}
        />
        <div className="command-list">
          {filteredItems.length === 0 ? (
            <div style={{ padding: 16, color: 'var(--muted)', textAlign: 'center' }}>
              No results for "{query}"
            </div>
          ) : (
            Object.entries(groupedItems).map(([section, sectionItems]) => (
              <div key={section}>
                <div style={{
                  padding: '8px 12px',
                  fontSize: '.7rem',
                  fontWeight: 600,
                  textTransform: 'uppercase',
                  letterSpacing: '.08em',
                  color: 'var(--muted)',
                }}>
                  {section}
                </div>
                {sectionItems.map((item) => {
                  const idx = currentIndex++
                  return (
                    <div
                      key={item.id}
                      className={`command-item${idx === selectedIndex ? ' selected' : ''}`}
                      onClick={() => { item.action(); onClose() }}
                      onMouseEnter={() => setSelectedIndex(idx)}
                    >
                      <div className="command-item-left">
                        <span className="command-name">{item.title}</span>
                      </div>
                      {item.hint && (
                        <span className="command-description">{item.hint}</span>
                      )}
                    </div>
                  )
                })}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}
