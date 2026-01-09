import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { apiRequest } from '../../utils/api'
import { searchProducts, getFilterOptions } from '../../services/productService'
import SearchBar from '../search/SearchBar'
import FilterPanel from '../filters/FilterPanel'
import SortDropdown from '../sort/SortDropdown'
import './EnhancedCataloguePage.css'

function EnhancedCataloguePage() {
  const navigate = useNavigate()
  const [showFilters, setShowFilters] = useState(false)
  const [products, setProducts] = useState([])
  const [wishlist, setWishlist] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [filterOptions, setFilterOptions] = useState({
    categories: [],
    brands: [],
    dosageForms: []
  })
  const [pagination, setPagination] = useState({
    currentPage: 0,
    totalPages: 0,
    totalResults: 0,
    pageSize: 20
  })
  
  const [filters, setFilters] = useState({
    categories: [],
    brands: [],
    priceRange: '',
    prescriptionRequired: null,
    dosageForms: []
  })
  
  const [sort, setSort] = useState({
    sort: 'name',
    order: 'asc'
  })
  
  const [message, setMessage] = useState('')

  // Load initial data and handle search/filter/sort changes
  useEffect(() => {
    fetchWishlist()
    fetchFilterOptions()
  }, [])

  useEffect(() => {
    performSearch()
  }, [searchQuery, filters, sort, pagination.currentPage])

  const fetchWishlist = async () => {
    try {
      const token = localStorage.getItem('token')
      if (!token) {
        setWishlist([])
        return
      }

      const response = await apiRequest('/api/wishlist')
      setWishlist(Array.isArray(response) ? response : [])
    } catch (error) {
      console.error('Failed to fetch wishlist:', error)
      setWishlist([])
    }
  }

  const fetchFilterOptions = async () => {
    try {
      const options = await getFilterOptions()
      setFilterOptions(options || { categories: [], brands: [], dosageForms: [] })
    } catch (error) {
      console.error('Failed to fetch filter options:', error)
      setFilterOptions({ categories: [], brands: [], dosageForms: [] })
    }
  }

  const performSearch = async (page = 0) => {
    try {
      setLoading(true)
      
      const searchParams = {
        query: searchQuery,
        page: page,
        size: pagination.pageSize,
        sort: sort.sort,
        order: sort.order
      }
      
      console.log('=== Search Parameters ===')
      console.log('searchQuery:', searchQuery)
      console.log('filters:', filters)
      console.log('sort:', sort)
      console.log('page:', page)
      
      // Add filters
      if (filters.categories.length > 0) {
        // For now, send as comma-separated IDs - backend will need to handle this
        searchParams.category = filters.categories.join(',')
        console.log('category filter:', searchParams.category)
      }
      
      if (filters.brands.length > 0) {
        // For now, send as comma-separated IDs - backend will need to handle this
        searchParams.brand = filters.brands.join(',')
        console.log('brand filter:', searchParams.brand)
      }
      
      if (filters.prescriptionRequired !== null && filters.prescriptionRequired !== undefined) {
        searchParams.prescriptionRequired = filters.prescriptionRequired
        console.log('prescription filter:', searchParams.prescriptionRequired)
      }
      
      if (filters.priceRange) {
        const [min, max] = filters.priceRange.split('-').map(p => p.replace('+', ''))
        if (min && min !== '0') searchParams.minPrice = parseFloat(min)
        if (max) searchParams.maxPrice = parseFloat(max)
        console.log('price filter:', { minPrice: searchParams.minPrice, maxPrice: searchParams.maxPrice })
      }
      
      if (filters.dosageForms.length > 0) {
        searchParams.dosageForm = filters.dosageForms.join(',')
        console.log('dosage form filter:', searchParams.dosageForm)
      }
      
      console.log('Final searchParams:', searchParams)
      
      const response = await searchProducts(searchParams)
      
      // Apply dosage form filtering on frontend if needed
      let filteredProducts = response.products || []
      if (filters.dosageForms.length > 0) {
        filteredProducts = filteredProducts.filter(product => 
          filters.dosageForms.includes(product.dosageForm)
        )
      }
      
      setProducts(filteredProducts)
      setPagination({
        currentPage: response.currentPage || 0,
        totalPages: response.totalPages || 0,
        totalResults: response.totalResults || 0,
        pageSize: response.pageSize || 20
      })
      
    } catch (error) {
      console.error('Failed to search products:', error)
      showMessage('Failed to load products', 'error')
      setProducts([])
      setPagination({
        currentPage: 0,
        totalPages: 0,
        totalResults: 0,
        pageSize: 20
      })
    } finally {
      setLoading(false)
    }
  }

  const handleSearch = (query) => {
    setSearchQuery(query)
    setPagination(prev => ({ ...prev, currentPage: 0 }))
  }

  const handleFiltersChange = (newFilters) => {
    setFilters(newFilters)
    setPagination(prev => ({ ...prev, currentPage: 0 }))
  }

  const handleSortChange = (newSort) => {
    setSort(newSort)
    setPagination(prev => ({ ...prev, currentPage: 0 }))
  }

  const handleClearFilters = () => {
    setFilters({
      categories: [],
      brands: [],
      priceRange: '',
      prescriptionRequired: null,
      dosageForms: []
    })
    setPagination(prev => ({ ...prev, currentPage: 0 }))
  }

  const handlePageChange = (page) => {
    setPagination(prev => ({ ...prev, currentPage: page }))
  }

  const handleAddToCart = async (product) => {
    try {
      const cartItem = {
        productId: product.id || product.sku,
        quantity: 1,
        unitPrice: product.currentPrice || product.mrp
      }
      
      await apiRequest('/api/cart/items', {
        method: 'POST',
        body: JSON.stringify(cartItem)
      })
      
      showMessage(`${product.name} added to cart`, 'success')
    } catch (error) {
      console.error('Failed to add to cart:', error)
      showMessage('Failed to add to cart', 'error')
    }
  }

  const handleViewDetails = (product) => {
    navigate(`/products/${product.id}`)
  }

  const handleAddToWishlist = (product) => {
    const token = localStorage.getItem('token')
    if (!token) {
      showMessage('Please login to use wishlist', 'error')
      return
    }

    const isInWishlist = wishlist.some(item => item.id === product.id)

    if (isInWishlist) {
      apiRequest(`/api/wishlist/${product.id}`, { method: 'DELETE' })
        .then(() => {
          setWishlist(prev => prev.filter(item => item.id !== product.id))
          showMessage('Removed from wishlist', 'success')
        })
        .catch((error) => {
          console.error('Failed to remove from wishlist:', error)
          showMessage('Failed to update wishlist', 'error')
        })
      return
    }

    apiRequest('/api/wishlist', {
      method: 'POST',
      body: JSON.stringify({ productId: product.id })
    })
      .then(() => {
        setWishlist(prev => [...prev, product])
        showMessage('Added to wishlist', 'success')
      })
      .catch((error) => {
        console.error('Failed to add to wishlist:', error)
        showMessage('Failed to update wishlist', 'error')
      })
  }

  const showMessage = (text, type = 'success') => {
    setMessage({ text, type })
    setTimeout(() => setMessage(''), 3000)
  }

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR'
    }).format(price)
  }

  const getActiveFiltersCount = () => {
    let count = 0
    if (searchQuery) count++
    if (filters.categories.length) count++
    if (filters.brands.length) count++
    if (filters.priceRange) count++
    if (filters.prescriptionRequired !== null && filters.prescriptionRequired !== undefined) count++
    if (filters.dosageForms.length) count++
    return count
  }

  return (
    <div className="enhanced-catalogue-page">
      {/* Message Display */}
      {message && (
        <div className="message-display">
          <div className={`message ${message.type || 'success'}`}>
            {message.text || message}
            <button className="message-close" onClick={() => setMessage('')}>×</button>
          </div>
        </div>
      )}
      
      <div className="catalogue-header">
        <div className="header-content">
          <h2>Medicine Catalogue</h2>
          <div className="header-info">
            {pagination.totalResults > 0 && (
              <span className="results-count">
                {pagination.totalResults} products found
              </span>
            )}
            {getActiveFiltersCount() > 0 && (
              <span className="active-filters-count">
                {getActiveFiltersCount()} filter{getActiveFiltersCount() !== 1 ? 's' : ''} active
              </span>
            )}
          </div>
        </div>
        
        <div className="header-controls">
          <button 
            className="filter-toggle-btn"
            onClick={() => setShowFilters(!showFilters)}
          >
            <span className="filter-icon">☰</span>
            Filters
            {getActiveFiltersCount() > 0 && (
              <span className="filter-indicator">{getActiveFiltersCount()}</span>
            )}
          </button>
        </div>
      </div>

      <div className="search-sort-section">
        <div className="search-container">
          <SearchBar onSearch={handleSearch} />
        </div>
        
        <div className="sort-container">
          <SortDropdown value={sort} onChange={handleSortChange} />
        </div>
      </div>

      <div className="catalogue-wrapper">
        {/* Filter overlay for mobile */}
        {showFilters && <div className="filter-overlay" onClick={() => setShowFilters(false)}></div>}
        
        <aside className={`catalogue-filters ${showFilters ? 'open' : 'closed'}`}>
          <div className="filters-header">
            <h3>Filters</h3>
            <button className="close-filters-btn" onClick={() => setShowFilters(false)}>✕</button>
          </div>
          
          <FilterPanel
            filters={filters}
            onFiltersChange={handleFiltersChange}
            onClearFilters={handleClearFilters}
          />
        </aside>

        <div className="products-section">
          {loading ? (
            <div className="loading-state">
              <div className="loading-spinner"></div>
              <span>Loading products...</span>
            </div>
          ) : (
            <>
              <div className="products-grid">
                {products.map(product => (
                  <div key={product.id} className="product-card">
                    <div className="product-image-container">
                      {product.imageUrl ? (
                        <img 
                          src={product.imageUrl} 
                          alt={product.altText || product.name}
                          className="product-image"
                        />
                      ) : (
                        <div className="product-image-placeholder">
                          <div className="placeholder-icon">💊</div>
                          <span>No Image</span>
                        </div>
                      )}
                      {product.prescriptionRequired && (
                        <div className="prescription-badge">Rx</div>
                      )}
                      {!product.inStock && (
                        <div className="out-of-stock-overlay">
                          <span>Out of Stock</span>
                        </div>
                      )}
                      <button 
                        className={`wishlist-btn ${wishlist.some(item => item.id === product.id) ? 'active' : ''}`}
                        onClick={() => handleAddToWishlist(product)}
                        title="Add to Wishlist"
                      >
                        <span className="heart-icon">❤️</span>
                      </button>
                    </div>
                    
                    <div className="product-info">
                      <div className="product-header">
                        <h3 className="product-name">{product.name}</h3>
                        <p className="product-strength">{product.strength}</p>
                      </div>
                      
                      <div className="product-details">
                        <p className="product-form">{product.dosageForm}</p>
                        <p className="product-pack-size">{product.packSize}</p>
                      </div>
                      
                      <div className="product-pricing">
                        <div className="price-row">
                          <span className="current-price">{formatPrice(product.mrp || product.currentPrice)}</span>
                          {product.hasDiscount && (
                            <span className="discount-badge">
                              -{product.discountPercentage}%
                            </span>
                          )}
                        </div>
                        {product.salePrice && product.salePrice !== product.mrp && (
                          <div className="original-price">
                            <span>{formatPrice(product.mrp)}</span>
                          </div>
                        )}
                      </div>
                      
                      <div className="product-stock">
                        <span className={`stock-status ${product.inStock ? 'in-stock' : 'out-of-stock'}`}>
                          {product.inStock ? `${product.totalStock} in stock` : 'Out of Stock'}
                        </span>
                      </div>
                      
                      <div className="product-actions">
                        <button 
                          className={`action-btn add-to-cart ${!product.inStock ? 'disabled' : ''}`}
                          disabled={!product.inStock}
                          onClick={() => handleAddToCart(product)}
                        >
                          Add to Cart
                        </button>
                        <button 
                          className="action-btn view-details"
                          onClick={() => handleViewDetails(product)}
                        >
                          Details
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              
              {products.length === 0 && !loading && (
                <div className="no-products">
                  <div className="no-products-icon">🔍</div>
                  <h3>No products found</h3>
                  <p>Try adjusting your search terms or filters</p>
                  <button className="clear-search-btn" onClick={() => {
                    setSearchQuery('')
                    handleClearFilters()
                  }}>
                    Clear Search & Filters
                  </button>
                </div>
              )}

              {/* Pagination */}
              {pagination.totalPages > 1 && (
                <div className="pagination">
                  <button
                    className="pagination-btn"
                    disabled={pagination.currentPage === 0}
                    onClick={() => handlePageChange(pagination.currentPage - 1)}
                  >
                    Previous
                  </button>
                  
                  <div className="pagination-info">
                    Page {pagination.currentPage + 1} of {pagination.totalPages}
                  </div>
                  
                  <button
                    className="pagination-btn"
                    disabled={pagination.currentPage === pagination.totalPages - 1}
                    onClick={() => handlePageChange(pagination.currentPage + 1)}
                  >
                    Next
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  )
}

export default EnhancedCataloguePage
