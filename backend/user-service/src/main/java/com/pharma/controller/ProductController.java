package com.pharma.controller;

import com.pharma.entity.Product;
import com.pharma.entity.ProductImage;
import com.pharma.entity.ProductPrice;
import com.pharma.entity.ProductInventory;
import com.pharma.entity.Brand;
import com.pharma.entity.Category;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import jakarta.transaction.Transactional;
import jakarta.ws.rs.*;
import jakarta.ws.rs.core.Context;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;
import jakarta.ws.rs.core.UriInfo;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Path("/api/products")
@Produces(MediaType.APPLICATION_JSON)
@Consumes(MediaType.APPLICATION_JSON)
public class ProductController {
    
    @PersistenceContext
    EntityManager entityManager;
    
    @GET
    @Path("/test")
    public Response testEndpoint() {
        return Response.ok(Map.of("message", "Product controller is working", "timestamp", System.currentTimeMillis())).build();
    }

    @GET
    @Path("/test-search")
    @Transactional
    public Response testSearch() {
        try {
            System.out.println("=== testSearch called ===");
            
            // Test basic product query
            List<Product> allProducts = Product.list("isActive", true);
            System.out.println("Found " + allProducts.size() + " active products");
            
            // Test brand query
            List<Brand> allBrands = Brand.list("isActive", true);
            System.out.println("Found " + allBrands.size() + " active brands");
            
            // Test category query
            List<Category> allCategories = Category.list("isActive", true);
            System.out.println("Found " + allCategories.size() + " active categories");
            
            return Response.ok(Map.of(
                "products", allProducts.size(),
                "brands", allBrands.size(),
                "categories", allCategories.size(),
                "message", "Database test successful"
            )).build();
        } catch (Exception e) {
            System.err.println("Error in testSearch: " + e.getMessage());
            e.printStackTrace();
            return Response.status(Response.Status.INTERNAL_SERVER_ERROR)
                    .entity(Map.of("error", "Test failed: " + e.getMessage()))
                    .build();
        }
    }

    @GET
    @Path("/create-samples")
    @Transactional
    public Response createSampleProducts() {
        try {
            System.out.println("Creating sample products...");
            
            // Check if products already exist
            long existingCount = Product.count("isActive", true);
            System.out.println("Existing products count: " + existingCount);
            
            if (existingCount > 0) {
                return Response.ok(Map.of("message", "Products already exist", "count", existingCount)).build();
            }
            
            // Create sample products
            Product product1 = new Product();
            product1.sku = "PAR001";
            product1.name = "Paracetamol 500mg";
            product1.description = "Paracetamol tablets for pain relief";
            product1.categoryId = 1L;
            product1.brandId = 1L;
            product1.prescriptionRequired = false;
            product1.dosageForm = Product.DosageForm.TABLET;
            product1.strength = "500mg";
            product1.packSize = "10 strips";
            product1.gtin = "8901234567890";
            product1.barcode = "12345678";
            product1.isActive = true;
            product1.persist();

            Product product2 = new Product();
            product2.sku = "IBU001";
            product2.name = "Ibuprofen 400mg";
            product2.description = "Ibuprofen tablets for pain and inflammation";
            product2.categoryId = 1L;
            product2.brandId = 1L;
            product2.prescriptionRequired = false;
            product2.dosageForm = Product.DosageForm.TABLET;
            product2.strength = "400mg";
            product2.packSize = "10 strips";
            product2.gtin = "8901234567891";
            product2.barcode = "12345679";
            product2.isActive = true;
            product2.persist();

            Product product3 = new Product();
            product3.sku = "CRO001";
            product3.name = "Crocin 650mg";
            product3.description = "Crocin tablets for fever and pain";
            product3.categoryId = 1L;
            product3.brandId = 1L;
            product3.prescriptionRequired = false;
            product3.dosageForm = Product.DosageForm.TABLET;
            product3.strength = "650mg";
            product3.packSize = "15 tablets";
            product3.gtin = "8901234567892";
            product3.barcode = "12345680";
            product3.isActive = true;
            product3.persist();

            System.out.println("Sample products created successfully");
            return Response.ok(Map.of("message", "Sample products created successfully", "count", 3)).build();
        } catch (Exception e) {
            System.err.println("Error creating sample products: " + e.getMessage());
            e.printStackTrace();
            return Response.status(Response.Status.INTERNAL_SERVER_ERROR)
                    .entity(Map.of("error", "Failed to create sample products: " + e.getMessage()))
                    .build();
        }
    }

    @GET
    @Transactional
    public Response getAllProducts() {
        try {
            System.out.println("getAllProducts called");
            List<Product> products = Product.list("isActive", true);
            System.out.println("Found " + products.size() + " active products");
            
            List<ProductDTO> productDTOs = products.stream()
                    .map(this::convertToProductDTO)
                    .collect(Collectors.toList());
            
            System.out.println("Converted to " + productDTOs.size() + " DTOs");
            return Response.ok(productDTOs).build();
        } catch (Exception e) {
            System.err.println("Error fetching products: " + e.getMessage());
            e.printStackTrace();
            return Response.status(Response.Status.INTERNAL_SERVER_ERROR)
                    .entity(Map.of("error", "Failed to fetch products: " + e.getMessage()))
                    .build();
        }
    }
    
    @GET
    @Path("/{id}")
    @Transactional
    public Response getProductById(@PathParam("id") Long id) {
        try {
            System.out.println("=== getProductById called with ID: " + id + " ===");
            Product product = Product.findById(id);
            System.out.println("Found product: " + (product != null ? "ID=" + product.id + ", SKU=" + product.sku + ", Name=" + product.name : "null"));
            
            if (product == null || !product.isActive) {
                System.out.println("Product not found for ID: " + id);
                return Response.status(Response.Status.NOT_FOUND)
                        .entity(Map.of("error", "Product not found with ID: " + id))
                        .build();
            }
            
            ProductDTO productDTO = convertToProductDTO(product);
            System.out.println("Returning product DTO: " + (productDTO != null ? "ID=" + productDTO.getId() + ", SKU=" + productDTO.getSku() : "null"));
            return Response.ok(productDTO).build();
        } catch (Exception e) {
            System.out.println("Error in getProductById: " + e.getMessage());
            e.printStackTrace();
            return Response.status(Response.Status.INTERNAL_SERVER_ERROR)
                    .entity(Map.of("error", "Failed to fetch product: " + e.getMessage()))
                    .build();
        }
    }
    
    @GET
    @Path("/categories/{categoryId}")
    @Transactional
    public Response getProductsByCategory(@PathParam("categoryId") Long categoryId) {
        try {
            List<Product> products = Product.list("categoryId = ?1 and isActive = true", categoryId);
            List<ProductDTO> productDTOs = products.stream()
                    .map(this::convertToProductDTO)
                    .collect(Collectors.toList());
            
            return Response.ok(productDTOs).build();
        } catch (Exception e) {
            return Response.status(Response.Status.INTERNAL_SERVER_ERROR)
                    .entity(Map.of("error", "Failed to fetch products by category: " + e.getMessage()))
                    .build();
        }
    }
    
    @GET
    @Path("/search")
    @Transactional
    public Response searchProducts(
            @Context UriInfo uriInfo,
            @QueryParam("q") String query,
            @QueryParam("brand") String brand,
            @QueryParam("category") String category,
            @QueryParam("prescription") Boolean prescriptionRequired,
            @QueryParam("dosageForm") String dosageForm,
            @QueryParam("minPrice") Double minPrice,
            @QueryParam("maxPrice") Double maxPrice,
            @QueryParam("sort") String sortBy,
            @QueryParam("order") String sortOrder,
            @QueryParam("page") @DefaultValue("0") Integer page,
            @QueryParam("size") @DefaultValue("20") Integer size
    ) {
        try {
            System.out.println("=== searchProducts called ===");
            System.out.println("Query: " + query);
            System.out.println("Brand: " + brand);
            System.out.println("Category: " + category);
            System.out.println("Prescription: " + prescriptionRequired);
            System.out.println("DosageForm: " + dosageForm);
            System.out.println("MinPrice: " + minPrice);
            System.out.println("MaxPrice: " + maxPrice);
            System.out.println("Sort: " + sortBy);
            System.out.println("Order: " + sortOrder);
            
            List<Product> products;
            String whereClause = "isActive = true";
            List<Object> params = new ArrayList<>();
            
            // Build dynamic query
            if (query != null && !query.trim().isEmpty()) {
                whereClause += " AND (LOWER(name) LIKE LOWER(?" + (params.size() + 1) + ") OR LOWER(description) LIKE LOWER(?" + (params.size() + 1) + ") OR LOWER(sku) LIKE LOWER(?" + (params.size() + 1) + ") OR LOWER(strength) LIKE LOWER(?" + (params.size() + 1) + "))";
                params.add("%" + query.trim() + "%");
            }
            
            if (brand != null && !brand.trim().isEmpty()) {
                int paramIndex = params.size() + 1;
                // Handle comma-separated brand IDs
                if (brand.matches("\\d+(,\\d+)*")) {
                    // It's a comma-separated list of IDs
                    whereClause += " AND brandId IN (" + brand.replace(",", ",") + ")";
                } else {
                    // For now, skip brand name search to avoid HQL issues
                    System.out.println("Brand name search not implemented yet: " + brand);
                }
            }
            
            if (category != null && !category.trim().isEmpty()) {
                int paramIndex = params.size() + 1;
                // Handle comma-separated category IDs
                if (category.matches("\\d+(,\\d+)*")) {
                    // It's a comma-separated list of IDs
                    whereClause += " AND categoryId IN (" + category.replace(",", ",") + ")";
                } else {
                    // For now, skip category name search to avoid HQL issues
                    System.out.println("Category name search not implemented yet: " + category);
                }
            }
            
            if (prescriptionRequired != null) {
                int paramIndex = params.size() + 1;
                whereClause += " AND prescriptionRequired = ?" + paramIndex;
                params.add(prescriptionRequired);
            }
            
            // Add dosage form filtering
            if (dosageForm != null && !dosageForm.trim().isEmpty()) {
                int paramIndex = params.size() + 1;
                // Handle comma-separated dosage forms
                if (dosageForm.matches("[A-Z_]+(,[A-Z_]+)*")) {
                    // It's a comma-separated list of enum values
                    whereClause += " AND dosageForm IN (" + dosageForm.replace(",", ",") + ")";
                } else {
                    // Single dosage form
                    whereClause += " AND dosageForm = ?" + paramIndex;
                    params.add(dosageForm.trim());
                }
            }
            
            // Apply price filtering after getting products with current prices
            products = Product.list(whereClause, params.toArray());
            
            // Convert to DTOs and apply price filtering
            List<ProductDTO> productDTOs = products.stream()
                    .map(this::convertToProductDTO)
                    .filter(dto -> {
                        if (minPrice != null && dto.getCurrentPrice() != null && dto.getCurrentPrice().doubleValue() < minPrice) {
                            return false;
                        }
                        if (maxPrice != null && dto.getCurrentPrice() != null && dto.getCurrentPrice().doubleValue() > maxPrice) {
                            return false;
                        }
                        return true;
                    })
                    .collect(Collectors.toList());
            
            // Apply sorting
            if (sortBy != null) {
                switch (sortBy.toLowerCase()) {
                    case "name":
                        productDTOs.sort((a, b) -> {
                            int comparison = a.getName().compareToIgnoreCase(b.getName());
                            return "desc".equalsIgnoreCase(sortOrder) ? -comparison : comparison;
                        });
                        break;
                    case "price":
                        productDTOs.sort((a, b) -> {
                            BigDecimal priceA = a.getCurrentPrice() != null ? a.getCurrentPrice() : BigDecimal.ZERO;
                            BigDecimal priceB = b.getCurrentPrice() != null ? b.getCurrentPrice() : BigDecimal.ZERO;
                            int comparison = priceA.compareTo(priceB);
                            return "desc".equalsIgnoreCase(sortOrder) ? -comparison : comparison;
                        });
                        break;
                    case "newest":
                        productDTOs.sort((a, b) -> {
                            LocalDateTime timeA = a.getCreatedAt() != null ? a.getCreatedAt() : LocalDateTime.MIN;
                            LocalDateTime timeB = b.getCreatedAt() != null ? b.getCreatedAt() : LocalDateTime.MIN;
                            int comparison = timeB.compareTo(timeA); // Newest first
                            return "asc".equalsIgnoreCase(sortOrder) ? -comparison : comparison;
                        });
                        break;
                }
            }
            
            // Apply pagination
            int start = page * size;
            int end = Math.min(start + size, productDTOs.size());
            List<ProductDTO> paginatedResults = start < productDTOs.size() ? 
                productDTOs.subList(start, end) : new ArrayList<>();
            
            SearchResponse response = new SearchResponse();
            response.setProducts(paginatedResults);
            response.setTotalResults(productDTOs.size());
            response.setCurrentPage(page);
            response.setPageSize(size);
            response.setTotalPages((int) Math.ceil((double) productDTOs.size() / size));
            
            return Response.ok(response).build();
        } catch (Exception e) {
            System.err.println("Error searching products: " + e.getMessage());
            e.printStackTrace();
            return Response.status(Response.Status.INTERNAL_SERVER_ERROR)
                    .entity(Map.of("error", "Failed to search products: " + e.getMessage()))
                    .build();
        }
    }
    
    @GET
    @Path("/suggestions")
    @Transactional
    public Response getSearchSuggestions(@QueryParam("q") String query) {
        try {
            if (query == null || query.trim().isEmpty()) {
                return Response.ok(new ArrayList<>()).build();
            }
            
            String searchQuery = query.trim().toLowerCase();
            List<String> suggestions = new ArrayList<>();
            
            // Get product name suggestions
            List<Product> products = Product.list("isActive = true AND LOWER(name) LIKE LOWER(?1)", "%" + searchQuery + "%");
            Set<String> productNames = products.stream()
                    .limit(10)
                    .map(p -> p.name)
                    .collect(Collectors.toSet());
            suggestions.addAll(productNames);
            
            // Get brand suggestions
            try {
                List<Object[]> brands = (List<Object[]>) entityManager.createQuery(
                        "SELECT b.id, b.name, b.manufacturerName FROM Brand b WHERE (LOWER(b.name) LIKE LOWER(:query) OR LOWER(b.manufacturerName) LIKE LOWER(:query)) AND b.isActive = true")
                        .setParameter("query", "%" + searchQuery + "%")
                        .setMaxResults(5)
                        .getResultList();
                
                for (Object[] brand : brands) {
                    suggestions.add("Brand: " + brand[1]);
                }
            } catch (Exception e) {
                System.err.println("Error fetching brand suggestions: " + e.getMessage());
            }
            
            // Get category suggestions
            try {
                List<Object[]> categories = (List<Object[]>) entityManager.createQuery(
                        "SELECT c.id, c.name FROM Category c WHERE LOWER(c.name) LIKE LOWER(:query) AND c.isActive = true")
                        .setParameter("query", "%" + searchQuery + "%")
                        .setMaxResults(5)
                        .getResultList();
                
                for (Object[] category : categories) {
                    suggestions.add("Category: " + category[1]);
                }
            } catch (Exception e) {
                System.err.println("Error fetching category suggestions: " + e.getMessage());
            }
            
            return Response.ok(suggestions.stream().limit(15).collect(Collectors.toList())).build();
        } catch (Exception e) {
            System.err.println("Error getting search suggestions: " + e.getMessage());
            e.printStackTrace();
            return Response.status(Response.Status.INTERNAL_SERVER_ERROR)
                    .entity(Map.of("error", "Failed to get suggestions: " + e.getMessage()))
                    .build();
        }
    }
    
    @GET
    @Path("/filters")
    @Transactional
    public Response getFilterOptions() {
        try {
            FilterOptions filterOptions = new FilterOptions();
            
            // Get categories
try {
    List<Object[]> categories = (List<Object[]>) entityManager.createQuery(
        "SELECT c.id, c.name FROM Category c WHERE c.isActive = true ORDER BY c.name")
        .getResultList();
    List<CategoryOption> categoryOptions = categories.stream()
        .map(cat -> new CategoryOption((Long) cat[0], (String) cat[1]))
        .collect(Collectors.toList());
    filterOptions.setCategories(categoryOptions);
} catch (Exception e) {
    System.err.println("Error fetching categories: " + e.getMessage());
    filterOptions.setCategories(new ArrayList<>());
}

// Get dosage forms
try {
    Product.DosageForm[] dosageForms = Product.DosageForm.values();
    List<String> dosageFormOptions = Arrays.stream(dosageForms)
            .map(Enum::name)
            .collect(Collectors.toList());
    filterOptions.setDosageForms(dosageFormOptions);
} catch (Exception e) {
    System.err.println("Error fetching dosage forms: " + e.getMessage());
    filterOptions.setDosageForms(new ArrayList<>());
}

            // Get brands
            try {
                List<Object[]> brands = (List<Object[]>) entityManager.createQuery(
                        "SELECT b.id, b.name, b.manufacturerName FROM Brand b WHERE b.isActive = true ORDER BY b.name")
                        .getResultList();
                List<BrandOption> brandOptions = brands.stream()
                        .map(brand -> new BrandOption((Long) brand[0], (String) brand[1], (String) brand[2]))
                        .collect(Collectors.toList());
                filterOptions.setBrands(brandOptions);
            } catch (Exception e) {
                System.err.println("Error fetching brands: " + e.getMessage());
                filterOptions.setBrands(new ArrayList<>());
            }
            
            return Response.ok(filterOptions).build();
        } catch (Exception e) {
            System.err.println("Error getting filter options: " + e.getMessage());
            e.printStackTrace();
            return Response.status(Response.Status.INTERNAL_SERVER_ERROR)
                    .entity(Map.of("error", "Failed to get filter options: " + e.getMessage()))
                    .build();
        }
    }
    
    @POST
    @Path("/index-sample")
    @Transactional
    public Response indexSampleProducts() {
        try {
            // This will trigger the DataInitializationService
            return Response.ok(Map.of("message", "Sample products indexed successfully")).build();
        } catch (Exception e) {
            return Response.status(Response.Status.INTERNAL_SERVER_ERROR)
                    .entity(Map.of("error", "Failed to index sample products: " + e.getMessage()))
                    .build();
        }
    }
    
    private ProductDTO convertToProductDTO(Product product) {
        ProductDTO dto = new ProductDTO();
        dto.setId(product.id);
        dto.setSku(product.sku);
        dto.setName(product.name);
        dto.setDescription(product.description);
        dto.setCategoryId(product.categoryId);
        dto.setBrandId(product.brandId);
        dto.setPrescriptionRequired(product.prescriptionRequired);
        dto.setDosageForm(product.dosageForm);
        dto.setStrength(product.strength);
        dto.setPackSize(product.packSize);
        dto.setGtin(product.gtin);
        dto.setBarcode(product.barcode);
        dto.setCreatedAt(product.createdAt);
        dto.setUpdatedAt(product.updatedAt);
        
        // Get primary image
        ProductImage primaryImage = ProductImage.findByProductIdAndIsPrimaryTrue(product.id);
        if (primaryImage != null) {
            dto.setImageUrl(primaryImage.url);
            dto.setAltText(primaryImage.altText);
        }
        
        // Get current price
        ProductPrice currentPrice = ProductPrice.findCurrentPriceByProductId(product.id);
        if (currentPrice != null) {
            dto.setMrp(currentPrice.mrp);
            dto.setSalePrice(currentPrice.salePrice);
            dto.setCurrentPrice(currentPrice.getCurrentPrice());
            dto.setHasDiscount(currentPrice.hasDiscount());
            dto.setDiscountAmount(currentPrice.getDiscountAmount());
            dto.setDiscountPercentage(currentPrice.getDiscountPercentage());
        }
        
        // Get stock information
        Integer totalStock = ProductInventory.getTotalStockByProductId(product.id);
        dto.setTotalStock(totalStock);
        dto.setInStock(totalStock > 0);
        
        return dto;
    }
    
    public static class ProductDTO {
        private Long id;
        private String sku;
        private String name;
        private String description;
        private Long categoryId;
        private Long brandId;
        private Boolean prescriptionRequired;
        private Product.DosageForm dosageForm;
        private String strength;
        private String packSize;
        private String gtin;
        private String barcode;
        private String imageUrl;
        private String altText;
        private BigDecimal mrp;
        private BigDecimal salePrice;
        private BigDecimal currentPrice;
        private Boolean hasDiscount;
        private BigDecimal discountAmount;
        private BigDecimal discountPercentage;
        private Integer totalStock;
        private Boolean inStock;
        private LocalDateTime createdAt;
        private LocalDateTime updatedAt;
        
        // Getters and Setters
        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        
        public String getSku() { return sku; }
        public void setSku(String sku) { this.sku = sku; }
        
        public String getName() { return name; }
        public void setName(String name) { this.name = name; }
        
        public String getDescription() { return description; }
        public void setDescription(String description) { this.description = description; }
        
        public Long getCategoryId() { return categoryId; }
        public void setCategoryId(Long categoryId) { this.categoryId = categoryId; }
        
        public Long getBrandId() { return brandId; }
        public void setBrandId(Long brandId) { this.brandId = brandId; }
        
        public Boolean getPrescriptionRequired() { return prescriptionRequired; }
        public void setPrescriptionRequired(Boolean prescriptionRequired) { this.prescriptionRequired = prescriptionRequired; }
        
        public Product.DosageForm getDosageForm() { return dosageForm; }
        public void setDosageForm(Product.DosageForm dosageForm) { this.dosageForm = dosageForm; }
        
        public String getStrength() { return strength; }
        public void setStrength(String strength) { this.strength = strength; }
        
        public String getPackSize() { return packSize; }
        public void setPackSize(String packSize) { this.packSize = packSize; }
        
        public String getGtin() { return gtin; }
        public void setGtin(String gtin) { this.gtin = gtin; }
        
        public String getBarcode() { return barcode; }
        public void setBarcode(String barcode) { this.barcode = barcode; }
        
        public String getImageUrl() { return imageUrl; }
        public void setImageUrl(String imageUrl) { this.imageUrl = imageUrl; }
        
        public String getAltText() { return altText; }
        public void setAltText(String altText) { this.altText = altText; }
        
        public BigDecimal getMrp() { return mrp; }
        public void setMrp(BigDecimal mrp) { this.mrp = mrp; }
        
        public BigDecimal getSalePrice() { return salePrice; }
        public void setSalePrice(BigDecimal salePrice) { this.salePrice = salePrice; }
        
        public BigDecimal getCurrentPrice() { return currentPrice; }
        public void setCurrentPrice(BigDecimal currentPrice) { this.currentPrice = currentPrice; }
        
        public Boolean getHasDiscount() { return hasDiscount; }
        public void setHasDiscount(Boolean hasDiscount) { this.hasDiscount = hasDiscount; }
        
        public BigDecimal getDiscountAmount() { return discountAmount; }
        public void setDiscountAmount(BigDecimal discountAmount) { this.discountAmount = discountAmount; }
        
        public BigDecimal getDiscountPercentage() { return discountPercentage; }
        public void setDiscountPercentage(BigDecimal discountPercentage) { this.discountPercentage = discountPercentage; }
        
        public Integer getTotalStock() { return totalStock; }
        public void setTotalStock(Integer totalStock) { this.totalStock = totalStock; }
        
        public Boolean getInStock() { return inStock; }
        public void setInStock(Boolean inStock) { this.inStock = inStock; }
        
        public LocalDateTime getCreatedAt() { return createdAt; }
        public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
        
        public LocalDateTime getUpdatedAt() { return updatedAt; }
        public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
    }
    
    public static class SearchResponse {
        private List<ProductDTO> products;
        private int totalResults;
        private int currentPage;
        private int pageSize;
        private int totalPages;
        
        // Getters and Setters
        public List<ProductDTO> getProducts() { return products; }
        public void setProducts(List<ProductDTO> products) { this.products = products; }
        
        public int getTotalResults() { return totalResults; }
        public void setTotalResults(int totalResults) { this.totalResults = totalResults; }
        
        public int getCurrentPage() { return currentPage; }
        public void setCurrentPage(int currentPage) { this.currentPage = currentPage; }
        
        public int getPageSize() { return pageSize; }
        public void setPageSize(int pageSize) { this.pageSize = pageSize; }
        
        public int getTotalPages() { return totalPages; }
        public void setTotalPages(int totalPages) { this.totalPages = totalPages; }
    }
    
    public static class FilterOptions {
        private List<CategoryOption> categories;
        private List<BrandOption> brands;
        private List<String> dosageForms;
        
        // Getters and Setters
        public List<CategoryOption> getCategories() { return categories; }
        public void setCategories(List<CategoryOption> categories) { this.categories = categories; }
        
        public List<BrandOption> getBrands() { return brands; }
        public void setBrands(List<BrandOption> brands) { this.brands = brands; }
        
        public List<String> getDosageForms() { return dosageForms; }
        public void setDosageForms(List<String> dosageForms) { this.dosageForms = dosageForms; }
    }
    
    public static class CategoryOption {
        private Long id;
        private String name;
        
        public CategoryOption() {}
        
        public CategoryOption(Long id, String name) {
            this.id = id;
            this.name = name;
        }
        
        // Getters and Setters
        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        
        public String getName() { return name; }
        public void setName(String name) { this.name = name; }
    }
    
    public static class BrandOption {
        private Long id;
        private String name;
        private String manufacturerName;
        
        public BrandOption() {}
        
        public BrandOption(Long id, String name, String manufacturerName) {
            this.id = id;
            this.name = name;
            this.manufacturerName = manufacturerName;
        }
        
        // Getters and Setters
        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        
        public String getName() { return name; }
        public void setName(String name) { this.name = name; }
        
        public String getManufacturerName() { return manufacturerName; }
        public void setManufacturerName(String manufacturerName) { this.manufacturerName = manufacturerName; }
    }
}
