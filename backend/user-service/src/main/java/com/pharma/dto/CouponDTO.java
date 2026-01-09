package com.pharma.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Max;
import java.math.BigDecimal;
import java.time.LocalDate;

public class CouponDTO {
    
    private Long id;
    
    @NotBlank(message = "Coupon code is required")
    @JsonProperty("code")
    private String code;
    
    @NotBlank(message = "Coupon name is required")
    @JsonProperty("name")
    private String name;
    
    @NotBlank(message = "Description is required")
    @JsonProperty("description")
    private String description;
    
    @NotNull(message = "Discount type is required")
    @JsonProperty("discountType")
    private String discountType;
    
    @NotNull(message = "Discount value is required")
    @Min(value = 0, message = "Discount value cannot be negative")
    @JsonProperty("discountValue")
    private BigDecimal discountValue;
    
    @Min(value = 0, message = "Minimum order amount cannot be negative")
    @JsonProperty("minOrderAmount")
    private BigDecimal minOrderAmount = BigDecimal.ZERO;
    
    @Min(value = 0, message = "Maximum discount cannot be negative")
    @JsonProperty("maxDiscount")
    private BigDecimal maxDiscount;
    
    @NotNull(message = "Usage limit is required")
    @Min(value = 1, message = "Usage limit must be at least 1")
    @JsonProperty("usageLimit")
    private Integer usageLimit;
    
    @JsonProperty("usageCount")
    private Integer usageCount = 0;
    
    @NotNull(message = "Start date is required")
    @JsonProperty("startDate")
    private LocalDate startDate;
    
    @NotNull(message = "End date is required")
    @JsonProperty("endDate")
    private LocalDate endDate;
    
    @JsonProperty("isActive")
    private Boolean isActive = true;
    
    @JsonProperty("isValid")
    private Boolean isValid;
    
    @JsonProperty("discountAmount")
    private BigDecimal discountAmount;
    
    // Constructors
    public CouponDTO() {}
    
    // Getters and Setters
    public Long getId() {
        return id;
    }
    
    public void setId(Long id) {
        this.id = id;
    }
    
    public String getCode() {
        return code;
    }
    
    public void setCode(String code) {
        this.code = code;
    }
    
    public String getName() {
        return name;
    }
    
    public void setName(String name) {
        this.name = name;
    }
    
    public String getDescription() {
        return description;
    }
    
    public void setDescription(String description) {
        this.description = description;
    }
    
    public String getDiscountType() {
        return discountType;
    }
    
    public void setDiscountType(String discountType) {
        this.discountType = discountType;
    }
    
    public BigDecimal getDiscountValue() {
        return discountValue;
    }
    
    public void setDiscountValue(BigDecimal discountValue) {
        this.discountValue = discountValue;
    }
    
    public BigDecimal getMinOrderAmount() {
        return minOrderAmount;
    }
    
    public void setMinOrderAmount(BigDecimal minOrderAmount) {
        this.minOrderAmount = minOrderAmount;
    }
    
    public BigDecimal getMaxDiscount() {
        return maxDiscount;
    }
    
    public void setMaxDiscount(BigDecimal maxDiscount) {
        this.maxDiscount = maxDiscount;
    }
    
    public Integer getUsageLimit() {
        return usageLimit;
    }
    
    public void setUsageLimit(Integer usageLimit) {
        this.usageLimit = usageLimit;
    }
    
    public Integer getUsageCount() {
        return usageCount;
    }
    
    public void setUsageCount(Integer usageCount) {
        this.usageCount = usageCount;
    }
    
    public LocalDate getStartDate() {
        return startDate;
    }
    
    public void setStartDate(LocalDate startDate) {
        this.startDate = startDate;
    }
    
    public LocalDate getEndDate() {
        return endDate;
    }
    
    public void setEndDate(LocalDate endDate) {
        this.endDate = endDate;
    }
    
    public Boolean getIsActive() {
        return isActive;
    }
    
    public void setIsActive(Boolean isActive) {
        this.isActive = isActive;
    }
    
    public Boolean getIsValid() {
        return isValid;
    }
    
    public void setIsValid(Boolean isValid) {
        this.isValid = isValid;
    }
    
    public BigDecimal getDiscountAmount() {
        return discountAmount;
    }
    
    public void setDiscountAmount(BigDecimal discountAmount) {
        this.discountAmount = discountAmount;
    }
}
