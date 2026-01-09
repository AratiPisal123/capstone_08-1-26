package com.pharma.service;

import com.pharma.entity.Coupon;
import com.pharma.dto.CouponDTO;
import com.pharma.repository.CouponRepository;
import jakarta.enterprise.context.ApplicationScoped;
import jakarta.inject.Inject;
import jakarta.transaction.Transactional;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

@ApplicationScoped
public class CouponService {
    
    @Inject
    CouponRepository couponRepository;
    
    public List<CouponDTO> getAllActiveCoupons() {
        List<Coupon> coupons = couponRepository.findActiveCoupons();
        return coupons.stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }
    
    public CouponDTO getCouponByCode(String code) {
        Coupon coupon = couponRepository.findActiveByCode(code);
        if (coupon == null) {
            return null;
        }
        return convertToDTO(coupon);
    }
    
    public CouponDTO validateCoupon(String code, BigDecimal orderAmount) {
        Coupon coupon = couponRepository.findActiveByCode(code);
        if (coupon == null) {
            return null;
        }
        
        CouponDTO dto = convertToDTO(coupon);
        boolean isValid = coupon.isValidForOrder(orderAmount);
        dto.setIsValid(isValid);
        
        if (isValid) {
            dto.setDiscountAmount(coupon.calculateDiscount(orderAmount));
        } else {
            dto.setDiscountAmount(BigDecimal.ZERO);
            // Include minimum order amount for better error messages
            if (orderAmount.compareTo(coupon.minOrderAmount) < 0) {
                dto.setMinOrderAmount(coupon.minOrderAmount);
            }
        }
        
        return dto;
    }
    
    @Transactional
    public CouponDTO applyCoupon(String code, BigDecimal orderAmount) {
        Coupon coupon = couponRepository.findActiveByCode(code);
        if (coupon == null) {
            throw new IllegalArgumentException("Coupon not found or inactive");
        }
        
        if (!coupon.isValidForOrder(orderAmount)) {
            throw new IllegalArgumentException("Coupon is not valid for this order");
        }
        
        coupon.incrementUsage();
        couponRepository.persist(coupon);
        
        CouponDTO dto = convertToDTO(coupon);
        dto.setDiscountAmount(coupon.calculateDiscount(orderAmount));
        dto.setIsValid(true);
        
        return dto;
    }
    
    @Transactional
    public CouponDTO createCoupon(CouponDTO couponDTO) {
        if (couponRepository.existsByCode(couponDTO.getCode())) {
            throw new IllegalArgumentException("Coupon with this code already exists");
        }
        
        Coupon coupon = convertToEntity(couponDTO);
        couponRepository.persist(coupon);
        
        return convertToDTO(coupon);
    }
    
    @Transactional
    public CouponDTO updateCoupon(Long id, CouponDTO couponDTO) {
        Coupon coupon = couponRepository.findById(id);
        if (coupon == null) {
            throw new IllegalArgumentException("Coupon not found");
        }
        
        // Check if code is being changed and if new code already exists
        if (!coupon.code.equalsIgnoreCase(couponDTO.getCode()) && 
            couponRepository.existsByCode(couponDTO.getCode())) {
            throw new IllegalArgumentException("Coupon with this code already exists");
        }
        
        updateCouponFromDTO(coupon, couponDTO);
        couponRepository.persist(coupon);
        
        return convertToDTO(coupon);
    }
    
    @Transactional
    public void deleteCoupon(Long id) {
        Coupon coupon = couponRepository.findById(id);
        if (coupon == null) {
            throw new IllegalArgumentException("Coupon not found");
        }
        couponRepository.delete(coupon);
    }
    
    public List<CouponDTO> getValidCouponsForOrder(BigDecimal orderAmount) {
        List<Coupon> coupons = couponRepository.findValidCouponsForOrder(orderAmount);
        return coupons.stream()
                .map(coupon -> {
                    CouponDTO dto = convertToDTO(coupon);
                    dto.setIsValid(true);
                    dto.setDiscountAmount(coupon.calculateDiscount(orderAmount));
                    return dto;
                })
                .collect(Collectors.toList());
    }
    
    private CouponDTO convertToDTO(Coupon coupon) {
        CouponDTO dto = new CouponDTO();
        dto.setId(coupon.id);
        dto.setCode(coupon.code);
        dto.setName(coupon.name);
        dto.setDescription(coupon.description);
        dto.setDiscountValue(coupon.discountValue); // Return discountValue for API compatibility
        dto.setMinOrderAmount(coupon.minOrderAmount);
        dto.setMaxDiscount(coupon.maxDiscount);
        dto.setUsageLimit(coupon.usageLimit);
        dto.setUsageCount(coupon.usageCount);
        dto.setStartDate(coupon.startDate);
        dto.setEndDate(coupon.endDate);
        dto.setIsActive(coupon.isActive);
        dto.setIsValid(coupon.isValid());
        return dto;
    }
    
    private Coupon convertToEntity(CouponDTO dto) {
        Coupon coupon = new Coupon();
        coupon.code = dto.getCode().toUpperCase();
        coupon.name = dto.getName();
        coupon.description = dto.getDescription();
        coupon.discountPercentage = dto.getDiscountValue(); // Store percentage
        coupon.discountValue = dto.getDiscountValue(); // Also store as discountValue for DB compatibility
        coupon.minOrderAmount = dto.getMinOrderAmount();
        coupon.maxDiscount = dto.getMaxDiscount();
        coupon.usageLimit = dto.getUsageLimit();
        coupon.usageCount = dto.getUsageCount();
        coupon.startDate = dto.getStartDate();
        coupon.endDate = dto.getEndDate();
        coupon.isActive = dto.getIsActive();
        return coupon;
    }
    
    private void updateCouponFromDTO(Coupon coupon, CouponDTO dto) {
        coupon.code = dto.getCode().toUpperCase();
        coupon.name = dto.getName();
        coupon.description = dto.getDescription();
        coupon.discountPercentage = dto.getDiscountValue(); // Store percentage
        coupon.discountValue = dto.getDiscountValue(); // Also store as discountValue for DB compatibility
        coupon.minOrderAmount = dto.getMinOrderAmount();
        coupon.maxDiscount = dto.getMaxDiscount();
        coupon.usageLimit = dto.getUsageLimit();
        coupon.startDate = dto.getStartDate();
        coupon.endDate = dto.getEndDate();
        coupon.isActive = dto.getIsActive();
    }
}
