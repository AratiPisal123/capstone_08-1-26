import { useState, useEffect } from 'react'
import { getFilterOptions } from '../../services/productService'
import './FilterPanel.css'

function FilterPanel({ filters, onFiltersChange, onClearFilters }) {
  const [filterOptions, setFilterOptions] = useState({
    categories: [],
    brands: [],
    dosageForms: []
  })
  const [loading, setLoading] = useState(true)
  const [expandedSections, setExpandedSections] = useState({
    categories: true,
    brands: true,
    price: true,
    prescription: true,
    dosageForms: false
  })

  useEffect(() => {
    fetchFilterOptions()
  }, [])

  const fetchFilterOptions = async () => {
    try {
      setLoading(true)
      const options = await getFilterOptions()
      setFilterOptions(options || { categories: [], brands: [], dosageForms: [] })
    } catch (error) {
      console.error('Failed to fetch filter options:', error)
      setFilterOptions({ categories: [], brands: [], dosageForms: [] })
    } finally {
      setLoading(false)
    }
  }

  const toggleSection = (section) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }))
  }

  const handleCategoryChange = (categoryId, checked) => {
    const newCategories = checked 
      ? [...(filters.categories || []), categoryId]
      : (filters.categories || []).filter(id => id !== categoryId)
    
    onFiltersChange({ ...filters, categories: newCategories })
  }

  const handleBrandChange = (brandId, checked) => {
    const newBrands = checked 
      ? [...(filters.brands || []), brandId]
      : (filters.brands || []).filter(id => id !== brandId)
    
    onFiltersChange({ ...filters, brands: newBrands })
  }

  const handlePriceRangeChange = (range) => {
    onFiltersChange({ 
      ...filters, 
      priceRange: filters.priceRange === range ? '' : range 
    })
  }

  const handlePrescriptionChange = (value) => {
    onFiltersChange({ 
      ...filters, 
      prescriptionRequired: filters.prescriptionRequired === value ? null : value 
    })
  }

  const handleDosageFormChange = (form, checked) => {
    const newDosageForms = checked 
      ? [...(filters.dosageForms || []), form]
      : (filters.dosageForms || []).filter(f => f !== form)
    
    onFiltersChange({ ...filters, dosageForms: newDosageForms })
  }

  const getActiveFiltersCount = () => {
    let count = 0
    if (filters.categories?.length) count++
    if (filters.brands?.length) count++
    if (filters.priceRange) count++
    if (filters.prescriptionRequired !== null && filters.prescriptionRequired !== undefined) count++
    if (filters.dosageForms?.length) count++
    return count
  }

  const isFilterActive = (filterType, value) => {
    switch (filterType) {
      case 'category':
        return filters.categories?.includes(value)
      case 'brand':
        return filters.brands?.includes(value)
      case 'priceRange':
        return filters.priceRange === value
      case 'prescription':
        return filters.prescriptionRequired === value
      case 'dosageForm':
        return filters.dosageForms?.includes(value)
      default:
        return false
    }
  }

  if (loading) {
    return (
      <div className="filter-panel loading">
        <div className="filter-loading-spinner">
          <div className="spinner"></div>
          <span>Loading filters...</span>
        </div>
      </div>
    )
  }

  return (
    <div className="filter-panel">
      <div className="filter-header">
        <h3>Filters</h3>
        {getActiveFiltersCount() > 0 && (
          <button className="clear-filters-btn" onClick={onClearFilters}>
            Clear All ({getActiveFiltersCount()})
          </button>
        )}
      </div>

      {/* Categories Filter */}
      <div className="filter-section">
        <div 
          className="section-header"
          onClick={() => toggleSection('categories')}
        >
          <h4>Categories</h4>
          <span className={`expand-icon ${expandedSections.categories ? 'expanded' : ''}`}>
            {expandedSections.categories ? '−' : '+'}
          </span>
        </div>
        
        {expandedSections.categories && (
          <div className="section-content">
            {filterOptions.categories.map(category => (
              <div key={category.id} className="filter-item">
                <input 
                  type="checkbox" 
                  id={`category-${category.id}`}
                  checked={isFilterActive('category', category.id)}
                  onChange={(e) => handleCategoryChange(category.id, e.target.checked)}
                />
                <label htmlFor={`category-${category.id}`}>
                  {category.name}
                </label>
              </div>
            ))}
            
            {filterOptions.categories.length === 0 && (
              <div className="no-options">No categories available</div>
            )}
          </div>
        )}
      </div>

      {/* Brands Filter */}
      <div className="filter-section">
        <div 
          className="section-header"
          onClick={() => toggleSection('brands')}
        >
          <h4>Brands</h4>
          <span className={`expand-icon ${expandedSections.brands ? 'expanded' : ''}`}>
            {expandedSections.brands ? '−' : '+'}
          </span>
        </div>
        
        {expandedSections.brands && (
          <div className="section-content">
            {filterOptions.brands.map(brand => (
              <div key={brand.id} className="filter-item">
                <input 
                  type="checkbox" 
                  id={`brand-${brand.id}`}
                  checked={isFilterActive('brand', brand.id)}
                  onChange={(e) => handleBrandChange(brand.id, e.target.checked)}
                />
                <label htmlFor={`brand-${brand.id}`}>
                  <span className="brand-name">{brand.name}</span>
                  <span className="brand-manufacturer">{brand.manufacturerName}</span>
                </label>
              </div>
            ))}
            
            {filterOptions.brands.length === 0 && (
              <div className="no-options">No brands available</div>
            )}
          </div>
        )}
      </div>

      {/* Price Range Filter */}
      <div className="filter-section">
        <div 
          className="section-header"
          onClick={() => toggleSection('price')}
        >
          <h4>Price Range</h4>
          <span className={`expand-icon ${expandedSections.price ? 'expanded' : ''}`}>
            {expandedSections.price ? '−' : '+'}
          </span>
        </div>
        
        {expandedSections.price && (
          <div className="section-content">
            {[
              { id: '0-100', label: 'Under ₹100' },
              { id: '100-500', label: '₹100 - ₹500' },
              { id: '500-1000', label: '₹500 - ₹1000' },
              { id: '1000-', label: 'Above ₹1000' }
            ].map(range => (
              <div key={range.id} className="filter-item">
                <input 
                  type="checkbox" 
                  id={`price-${range.id}`}
                  checked={isFilterActive('priceRange', range.id)}
                  onChange={() => handlePriceRangeChange(range.id)}
                />
                <label htmlFor={`price-${range.id}`}>
                  {range.label}
                </label>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Prescription Filter */}
      <div className="filter-section">
        <div 
          className="section-header"
          onClick={() => toggleSection('prescription')}
        >
          <h4>Prescription</h4>
          <span className={`expand-icon ${expandedSections.prescription ? 'expanded' : ''}`}>
            {expandedSections.prescription ? '−' : '+'}
          </span>
        </div>
        
        {expandedSections.prescription && (
          <div className="section-content">
            <div className="filter-item">
              <input 
                type="checkbox" 
                id="prescription-yes"
                checked={isFilterActive('prescription', true)}
                onChange={() => handlePrescriptionChange(true)}
              />
              <label htmlFor="prescription-yes">
                <span className="prescription-indicator required">Rx</span>
                Prescription Required
              </label>
            </div>
            <div className="filter-item">
              <input 
                type="checkbox" 
                id="prescription-no"
                checked={isFilterActive('prescription', false)}
                onChange={() => handlePrescriptionChange(false)}
              />
              <label htmlFor="prescription-no">
                <span className="prescription-indicator not-required">OTC</span>
                No Prescription Required
              </label>
            </div>
          </div>
        )}
      </div>

      {/* Dosage Forms Filter */}
      <div className="filter-section">
        <div 
          className="section-header"
          onClick={() => toggleSection('dosageForms')}
        >
          <h4>Dosage Form</h4>
          <span className={`expand-icon ${expandedSections.dosageForms ? 'expanded' : ''}`}>
            {expandedSections.dosageForms ? '−' : '+'}
          </span>
        </div>
        
        {expandedSections.dosageForms && (
          <div className="section-content">
            {filterOptions.dosageForms.map(form => (
              <div key={form} className="filter-item">
                <input 
                  type="checkbox" 
                  id={`dosage-${form}`}
                  checked={isFilterActive('dosageForm', form)}
                  onChange={(e) => handleDosageFormChange(form, e.target.checked)}
                />
                <label htmlFor={`dosage-${form}`}>
                  {form.charAt(0) + form.slice(1).toLowerCase()}
                </label>
              </div>
            ))}
            
            {filterOptions.dosageForms.length === 0 && (
              <div className="no-options">No dosage forms available</div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

export default FilterPanel
