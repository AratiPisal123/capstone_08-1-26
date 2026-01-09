package com.pharma.util;

import com.pharma.entity.Coupon;
import io.quarkus.runtime.StartupEvent;
import jakarta.enterprise.context.ApplicationScoped;
import jakarta.enterprise.event.Observes;
import jakarta.inject.Inject;
import jakarta.transaction.Transactional;
import java.math.BigDecimal;
import java.time.LocalDate;

@ApplicationScoped
public class CouponDataInitializer {
    
    @Inject
    com.pharma.repository.CouponRepository couponRepository;
    
    @Transactional
    public void onStart(@Observes StartupEvent event) {
        // Only initialize if no coupons exist
        if (couponRepository.count() == 0) {
            initializeCoupons();
        }
    }
    
    @Transactional
    public void initializeCoupons() {
        // SAVE20 - 20% discount
        Coupon save20 = new Coupon();
        save20.code = "SAVE20";
        save20.name = "Save 20% Discount";
        save20.description = "Get 20% off on your order";
        save20.discountPercentage = new BigDecimal("20");
        save20.discountValue = BigDecimal.ZERO; // Use percentage-based calculation
        save20.minOrderAmount = new BigDecimal("100"); // Back to normal
        save20.maxDiscount = new BigDecimal("500");
        save20.usageLimit = 1000;
        save20.startDate = LocalDate.now();
        save20.endDate = LocalDate.now().plusMonths(6);
        save20.isActive = true;
        couponRepository.persist(save20);
        
        // SAVE30 - 30% discount
        Coupon save30 = new Coupon();
        save30.code = "SAVE30";
        save30.name = "Save 30% Discount";
        save30.description = "Get 30% off on your order";
        save30.discountPercentage = new BigDecimal("30");
        save30.discountValue = BigDecimal.ZERO; // Use percentage-based calculation
        save30.minOrderAmount = new BigDecimal("200"); // Back to normal
        save30.maxDiscount = new BigDecimal("750");
        save30.usageLimit = 500;
        save30.startDate = LocalDate.now();
        save30.endDate = LocalDate.now().plusMonths(6);
        save30.isActive = true;
        couponRepository.persist(save30);
        
        // SAVE15 - 15% discount
        Coupon save15 = new Coupon();
        save15.code = "SAVE15";
        save15.name = "Save 15% Discount";
        save15.description = "Get 15% off on your order";
        save15.discountPercentage = new BigDecimal("15");
        save15.discountValue = BigDecimal.ZERO; // Use percentage-based calculation
        save15.minOrderAmount = new BigDecimal("50");
        save15.maxDiscount = new BigDecimal("300");
        save15.usageLimit = 2000;
        save15.startDate = LocalDate.now();
        save15.endDate = LocalDate.now().plusMonths(6);
        save15.isActive = true;
        couponRepository.persist(save15);
        
        // SAVE25 - 25% discount
        Coupon save25 = new Coupon();
        save25.code = "SAVE25";
        save25.name = "Save 25% Discount";
        save25.description = "Get 25% off on your order";
        save25.discountPercentage = new BigDecimal("25");
        save25.discountValue = BigDecimal.ZERO; // Use percentage-based calculation
        save25.minOrderAmount = new BigDecimal("150");
        save25.maxDiscount = new BigDecimal("600");
        save25.usageLimit = 750;
        save25.startDate = LocalDate.now();
        save25.endDate = LocalDate.now().plusMonths(6);
        save25.isActive = true;
        couponRepository.persist(save25);
        
        // SAVE50 - 50% discount
        Coupon save50 = new Coupon();
        save50.code = "SAVE50";
        save50.name = "Save 50% Discount";
        save50.description = "Get 50% off on your order - Special offer!";
        save50.discountPercentage = new BigDecimal("50");
        save50.discountValue = BigDecimal.ZERO; // Use percentage-based calculation
        save50.minOrderAmount = new BigDecimal("300");
        save50.maxDiscount = new BigDecimal("1000");
        save50.usageLimit = 100;
        save50.startDate = LocalDate.now();
        save50.endDate = LocalDate.now().plusMonths(3);
        save50.isActive = true;
        couponRepository.persist(save50);
        
        // FREESHIP - Free shipping (fixed amount)
        Coupon freeship = new Coupon();
        freeship.code = "FREESHIP";
        freeship.name = "Free Shipping";
        freeship.description = "Get free shipping on your order";
        freeship.discountPercentage = BigDecimal.ZERO; // Not used
        freeship.discountValue = new BigDecimal("50"); // Fixed shipping cost
        freeship.minOrderAmount = new BigDecimal("0");
        freeship.maxDiscount = new BigDecimal("50"); // Max shipping cost
        freeship.usageLimit = 5000;
        freeship.startDate = LocalDate.now();
        freeship.endDate = LocalDate.now().plusMonths(12);
        freeship.isActive = true;
        couponRepository.persist(freeship);
        
        // FLAT100 - Flat ₹100 off (fixed amount)
        Coupon flat100 = new Coupon();
        flat100.code = "FLAT100";
        flat100.name = "Flat ₹100 Off";
        flat100.description = "Get flat ₹100 off on your order";
        flat100.discountPercentage = BigDecimal.ZERO; // Not used
        flat100.discountValue = new BigDecimal("100"); // Fixed amount
        flat100.minOrderAmount = new BigDecimal("250");
        flat100.maxDiscount = new BigDecimal("100");
        flat100.usageLimit = 1500;
        flat100.startDate = LocalDate.now();
        flat100.endDate = LocalDate.now().plusMonths(6);
        flat100.isActive = true;
        couponRepository.persist(flat100);
        
        // NEWUSER - Special discount for new users (percentage)
        Coupon newuser = new Coupon();
        newuser.code = "NEWUSER";
        newuser.name = "New User Discount";
        newuser.description = "Special discount for new users - 20% off";
        newuser.discountPercentage = new BigDecimal("20");
        newuser.discountValue = BigDecimal.ZERO; // Use percentage-based calculation
        newuser.minOrderAmount = new BigDecimal("100");
        newuser.maxDiscount = new BigDecimal("200");
        newuser.usageLimit = 10000;
        newuser.startDate = LocalDate.now();
        newuser.endDate = LocalDate.now().plusYears(1);
        newuser.isActive = true;
        couponRepository.persist(newuser);
    }
}
