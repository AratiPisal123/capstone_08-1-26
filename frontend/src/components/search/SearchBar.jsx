import { useState, useEffect, useRef } from 'react'
import { getSearchSuggestions } from '../../services/productService'
import './SearchBar.css'

function SearchBar({ onSearch, placeholder = "Search products, brands, categories..." }) {
  const [query, setQuery] = useState('')
  const [suggestions, setSuggestions] = useState([])
  const [showSuggestions, setShowSuggestions] = useState(false)
  const [loading, setLoading] = useState(false)
  const [selectedIndex, setSelectedIndex] = useState(-1)
  
  const searchRef = useRef(null)
  const inputRef = useRef(null)
  const debounceRef = useRef(null)

  // Fetch suggestions when query changes
  useEffect(() => {
    if (query.trim().length < 2) {
      setSuggestions([])
      setShowSuggestions(false)
      return
    }

    // Debounce API calls
    if (debounceRef.current) {
      clearTimeout(debounceRef.current)
    }

    debounceRef.current = setTimeout(() => {
      fetchSuggestions()
    }, 300)

    return () => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current)
      }
    }
  }, [query])

  const fetchSuggestions = async () => {
    try {
      setLoading(true)
      const suggestionsData = await getSearchSuggestions(query.trim())
      setSuggestions(suggestionsData || [])
      setShowSuggestions(true)
      setSelectedIndex(-1)
    } catch (error) {
      console.error('Failed to fetch suggestions:', error)
      setSuggestions([])
      setShowSuggestions(false)
    } finally {
      setLoading(false)
    }
  }

  const handleInputChange = (e) => {
    setQuery(e.target.value)
  }

  const handleInputFocus = () => {
    if (query.trim().length >= 2 && suggestions.length > 0) {
      setShowSuggestions(true)
    }
  }

  const handleInputBlur = () => {
    // Delay hiding suggestions to allow click events
    setTimeout(() => {
      setShowSuggestions(false)
    }, 150)
  }

  const handleKeyDown = (e) => {
    if (!showSuggestions || suggestions.length === 0) return

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault()
        setSelectedIndex(prev => 
          prev < suggestions.length - 1 ? prev + 1 : 0
        )
        break
      case 'ArrowUp':
        e.preventDefault()
        setSelectedIndex(prev => 
          prev > 0 ? prev - 1 : suggestions.length - 1
        )
        break
      case 'Enter':
        e.preventDefault()
        if (selectedIndex >= 0) {
          selectSuggestion(suggestions[selectedIndex])
        } else {
          performSearch()
        }
        break
      case 'Escape':
        setShowSuggestions(false)
        setSelectedIndex(-1)
        inputRef.current?.blur()
        break
    }
  }

  const selectSuggestion = (suggestion) => {
    // Extract the actual search term from suggestion
    let searchTerm = suggestion
    if (suggestion.startsWith('Category: ')) {
      searchTerm = suggestion.replace('Category: ', '')
    } else if (suggestion.startsWith('Brand: ')) {
      searchTerm = suggestion.replace('Brand: ', '')
    }
    
    setQuery(searchTerm)
    setShowSuggestions(false)
    setSelectedIndex(-1)
    
    // Trigger search with the selected suggestion
    performSearch(searchTerm)
  }

  const performSearch = (searchTerm = query) => {
    if (searchTerm.trim()) {
      onSearch(searchTerm.trim())
    }
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    performSearch()
    setShowSuggestions(false)
  }

  const clearSearch = () => {
    setQuery('')
    setSuggestions([])
    setShowSuggestions(false)
    setSelectedIndex(-1)
    inputRef.current?.focus()
  }

  // Click outside to close suggestions
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (searchRef.current && !searchRef.current.contains(event.target)) {
        setShowSuggestions(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [])

  return (
    <div className="search-bar" ref={searchRef}>
      <form onSubmit={handleSubmit} className="search-form">
        <div className="search-input-container">
          <input
            ref={inputRef}
            type="text"
            className="search-input"
            placeholder={placeholder}
            value={query}
            onChange={handleInputChange}
            onFocus={handleInputFocus}
            onBlur={handleInputBlur}
            onKeyDown={handleKeyDown}
            autoComplete="off"
          />
          
          {query && (
            <button
              type="button"
              className="search-clear-btn"
              onClick={clearSearch}
              title="Clear search"
            >
              ×
            </button>
          )}
          
          <button
            type="submit"
            className="search-submit-btn"
            title="Search"
            disabled={!query.trim()}
          >
            🔍
          </button>
        </div>

        {/* Loading indicator */}
        {loading && (
          <div className="search-loading">
            <div className="loading-spinner"></div>
          </div>
        )}

        {/* Suggestions dropdown */}
        {showSuggestions && suggestions.length > 0 && (
          <div className="search-suggestions">
            {suggestions.map((suggestion, index) => {
              let icon = '💊'
              let displayText = suggestion
              
              if (suggestion.startsWith('Category: ')) {
                icon = '📁'
                displayText = suggestion.replace('Category: ', '')
              } else if (suggestion.startsWith('Brand: ')) {
                icon = '🏷️'
                displayText = suggestion.replace('Brand: ', '')
              }
              
              return (
                <div
                  key={index}
                  className={`suggestion-item ${index === selectedIndex ? 'selected' : ''}`}
                  onClick={() => selectSuggestion(suggestion)}
                  onMouseEnter={() => setSelectedIndex(index)}
                >
                  <span className="suggestion-icon">{icon}</span>
                  <span className="suggestion-text">{displayText}</span>
                </div>
              )
            })}
          </div>
        )}

        {/* No suggestions message */}
        {showSuggestions && !loading && query.trim().length >= 2 && suggestions.length === 0 && (
          <div className="search-suggestions">
            <div className="no-suggestions">
              <span>No suggestions found</span>
            </div>
          </div>
        )}
      </form>
    </div>
  )
}

export default SearchBar
