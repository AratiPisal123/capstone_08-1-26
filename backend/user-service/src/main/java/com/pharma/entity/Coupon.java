package com.pharma.entity;

import io.quarkus.hibernate.orm.panache.PanacheEntity;
import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "coupons")
public class Coupon extends PanacheEntity {
    
    @NotBlank(message = "Coupon code is required")
    @Size(max = 20)
    @Column(name = "code", nullable = false, unique = true)
    public String code;
    
    @NotBlank(message = "Coupon name is required")
    @Size(max = 100)
    @Column(name = "name", nullable = false)
    public String name;
    
    @NotBlank(message = "Description is required")
    @Column(columnDefinition = "TEXT")
    public String description;
    
    @Column(name = "discount_percentage", nullable = false)
    public java.math.BigDecimal discountPercentage;
    
    @Column(name = "discount_value", nullable = false)
    public java.math.BigDecimal discountValue;
    
    @Min(value = 0, message = "Minimum order amount cannot be negative")
    @Column(name = "min_order_amount")
    public java.math.BigDecimal minOrderAmount = java.math.BigDecimal.ZERO;
    
    @Min(value = 0, message = "Maximum discount cannot be negative")
    @Column(name = "max_discount")
    public java.math.BigDecimal maxDiscount;
    
    @NotNull(message = "Usage limit is required")
    @Min(value = 1, message = "Usage limit must be at least 1")
    @Column(name = "usage_limit", nullable = false)
    public Integer usageLimit;
    
    @Column(name = "usage_count", nullable = false)
    public Integer usageCount = 0;
    
    @NotNull(message = "Start date is required")
    @Column(name = "start_date", nullable = false)
    public LocalDate startDate;
    
    @NotNull(message = "End date is required")
    @Column(name = "end_date", nullable = false)
    public LocalDate endDate;
    
    @Column(name = "is_active", nullable = false)
    public Boolean isActive = true;
    
    @Column(name = "created_at")
    public LocalDateTime createdAt;
    
    @Column(name = "updated_at")
    public LocalDateTime updatedAt;
    
    public enum DiscountType {
        PERCENTAGE,
        FIXED_AMOUNT
    }
    
    @PrePersist
    @PreUpdate
    public void updateTimeStamps() {
        if (createdAt == null) {
            createdAt = LocalDateTime.now();
        }
        updatedAt = LocalDateTime.now();
    }
    
    // Business methods
    public boolean isValid() {
        if (!isActive) {
            return false;
        }
        
        LocalDateTime now = LocalDateTime.now();
        LocalDate today = now.toLocalDate();
        
        if (today.isBefore(startDate) || today.isAfter(endDate)) {
            return false;
        }
        
        if (usageCount >= usageLimit) {
            return false;
        }
        
        return true;
    }
    
    public boolean isValidForOrder(java.math.BigDecimal orderAmount) {
        if (!isValid()) {
            return false;
        }
        
        if (orderAmount.compareTo(minOrderAmount) < 0) {
            return false;
        }
        
        return true;
    }
    
    public java.math.BigDecimal calculateDiscount(java.math.BigDecimal orderAmount) {
        if (!isValidForOrder(orderAmount)) {
            return java.math.BigDecimal.ZERO;
        }
        
        // Use discountValue if available, otherwise use discountPercentage
        java.math.BigDecimal discount;
        if (discountValue != null && discountValue.compareTo(java.math.BigDecimal.ZERO) > 0) {
            discount = discountValue; // Fixed amount discount
        } else {
            discount = orderAmount.multiply(discountPercentage.divide(java.math.BigDecimal.valueOf(100))); // Percentage discount
        }
        
        // Apply maximum discount limit if set
        if (maxDiscount != null && discount.compareTo(maxDiscount) > 0) {
            discount = maxDiscount;
        }
        
        // Ensure discount doesn't exceed order amount
        if (discount.compareTo(orderAmount) > 0) {
            discount = orderAmount;
        }
        
        return discount;
    }
    
    public void incrementUsage() {
        usageCount++;
    }
    
    // Static finder methods
    public static Coupon findByCode(String code) {
        return find("code", code.toUpperCase()).firstResult();
    }
    
    public static Coupon findActiveByCode(String code) {
        return find("code = ?1 AND isActive = true", code.toUpperCase()).firstResult();
    }
    
    public static java.util.List<Coupon> findActiveCoupons() {
        LocalDate today = LocalDate.now();
        return find("isActive = true AND startDate <= ?1 AND endDate >= ?2", today, today).list();
    }
}
