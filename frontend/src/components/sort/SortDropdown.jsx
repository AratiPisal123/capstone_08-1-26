import { useState } from 'react'
import './SortDropdown.css'

const sortOptions = [
  { value: 'name', order: 'asc', label: 'Name: A to Z', icon: '🔤' },
  { value: 'name', order: 'desc', label: 'Name: Z to A', icon: '🔤' },
  { value: 'price', order: 'asc', label: 'Price: Low to High', icon: '💰' },
  { value: 'price', order: 'desc', label: 'Price: High to Low', icon: '💰' },
  { value: 'newest', order: 'desc', label: 'Newest First', icon: '🆕' },
  { value: 'newest', order: 'asc', label: 'Oldest First', icon: '📅' }
]

function SortDropdown({ value, onChange }) {
  const [isOpen, setIsOpen] = useState(false)
  
  const currentSort = sortOptions.find(option => 
    option.value === value?.sort && option.order === value?.order
  ) || sortOptions[0]

  const handleSelect = (option) => {
    onChange({ sort: option.value, order: option.order })
    setIsOpen(false)
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Escape') {
      setIsOpen(false)
    }
  }

  return (
    <div className="sort-dropdown">
      <button
        className="sort-button"
        onClick={() => setIsOpen(!isOpen)}
        onKeyDown={handleKeyDown}
        aria-expanded={isOpen}
        aria-haspopup="listbox"
      >
        <span className="sort-icon">{currentSort.icon}</span>
        <span className="sort-label">{currentSort.label}</span>
        <span className={`sort-arrow ${isOpen ? 'open' : ''}`}>▼</span>
      </button>

      {isOpen && (
        <>
          <div className="sort-backdrop" onClick={() => setIsOpen(false)} />
          <div className="sort-menu" role="listbox">
            {sortOptions.map((option) => (
              <button
                key={`${option.value}-${option.order}`}
                className={`sort-option ${
                  currentSort.value === option.value && currentSort.order === option.order
                    ? 'active'
                    : ''
                }`}
                onClick={() => handleSelect(option)}
                role="option"
                aria-selected={
                  currentSort.value === option.value && currentSort.order === option.order
                }
              >
                <span className="option-icon">{option.icon}</span>
                <span className="option-label">{option.label}</span>
                {currentSort.value === option.value && currentSort.order === option.order && (
                  <span className="option-check">✓</span>
                )}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  )
}

export default SortDropdown
