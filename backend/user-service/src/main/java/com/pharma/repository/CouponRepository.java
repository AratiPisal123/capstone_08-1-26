package com.pharma.repository;

import com.pharma.entity.Coupon;
import io.quarkus.hibernate.orm.panache.PanacheRepository;
import jakarta.enterprise.context.ApplicationScoped;

import java.time.LocalDate;
import java.util.List;

@ApplicationScoped
public class CouponRepository implements PanacheRepository<Coupon> {
    
    public Coupon findByCode(String code) {
        return find("code", code.toUpperCase()).firstResult();
    }
    
    public Coupon findActiveByCode(String code) {
        LocalDate today = LocalDate.now();
        return find("code = ?1 AND isActive = true AND startDate <= ?2 AND endDate >= ?3", 
                   code.toUpperCase(), today, today).firstResult();
    }
    
    public List<Coupon> findActiveCoupons() {
        LocalDate today = LocalDate.now();
        return find("isActive = true AND startDate <= ?1 AND endDate >= ?2", today, today).list();
    }
    
    public List<Coupon> findValidCouponsForOrder(java.math.BigDecimal orderAmount) {
        LocalDate today = LocalDate.now();
        return find("isActive = true AND startDate <= ?1 AND endDate >= ?2 AND minOrderAmount <= ?3 AND usageCount < usageLimit", 
                   today, today, orderAmount).list();
    }
    
    public boolean existsByCode(String code) {
        return count("code", code.toUpperCase()) > 0;
    }
}
