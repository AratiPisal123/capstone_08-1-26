import { apiRequest } from '../utils/api'

// Fetch all products
export const fetchProducts = async () => {
  try {
    const response = await apiRequest('/api/products')
    return response
  } catch (error) {
    console.error('Failed to fetch products:', error)
    throw error
  }
}

// Fetch product by ID
export const fetchProductById = async (productId) => {
  try {
    const response = await apiRequest(`/api/products/${productId}`)
    return response
  } catch (error) {
    console.error('Failed to fetch product:', error)
    throw error
  }
}

// Advanced search products with filtering and sorting
export const searchProducts = async (searchParams) => {
  try {
    const params = new URLSearchParams()
    
    if (searchParams.query) params.append('q', searchParams.query)
    if (searchParams.brand) params.append('brand', searchParams.brand)
    if (searchParams.category) params.append('category', searchParams.category)
    if (searchParams.prescriptionRequired !== undefined) params.append('prescription', searchParams.prescriptionRequired)
    if (searchParams.minPrice) params.append('minPrice', searchParams.minPrice)
    if (searchParams.maxPrice) params.append('maxPrice', searchParams.maxPrice)
    if (searchParams.sort) params.append('sort', searchParams.sort)
    if (searchParams.order) params.append('order', searchParams.order)
    if (searchParams.page) params.append('page', searchParams.page)
    if (searchParams.size) params.append('size', searchParams.size)
    
    const response = await apiRequest(`/api/products/search?${params.toString()}`)
    return response
  } catch (error) {
    console.error('Failed to search products:', error)
    throw error
  }
}

// Get search suggestions
export const getSearchSuggestions = async (query) => {
  try {
    const response = await apiRequest(`/api/products/suggestions?q=${encodeURIComponent(query)}`)
    return response
  } catch (error) {
    console.error('Failed to get search suggestions:', error)
    throw error
  }
}

// Get filter options
export const getFilterOptions = async () => {
  try {
    const response = await apiRequest('/api/products/filters')
    return response
  } catch (error) {
    console.error('Failed to get filter options:', error)
    throw error
  }
}

// Legacy search products (for backward compatibility)
export const searchProductsLegacy = async (query) => {
  try {
    const response = await apiRequest(`/api/products/search?q=${encodeURIComponent(query)}`)
    return response
  } catch (error) {
    console.error('Failed to search products:', error)
    throw error
  }
}

// Get products by category
export const getProductsByCategory = async (categoryId) => {
  try {
    const response = await apiRequest(`/api/products/category/${categoryId}`)
    return response
  } catch (error) {
    console.error('Failed to fetch products by category:', error)
    throw error
  }
}
