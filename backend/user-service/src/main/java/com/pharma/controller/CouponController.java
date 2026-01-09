package com.pharma.controller;

import com.pharma.dto.CouponDTO;
import com.pharma.service.CouponService;
import jakarta.inject.Inject;
import jakarta.ws.rs.*;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;
import java.math.BigDecimal;
import java.util.List;

@Path("/api/coupons")
@Produces(MediaType.APPLICATION_JSON)
@Consumes(MediaType.APPLICATION_JSON)
public class CouponController {
    
    @Inject
    CouponService couponService;
    
    @GET
    public Response getAllActiveCoupons() {
        try {
            List<CouponDTO> coupons = couponService.getAllActiveCoupons();
            return Response.ok(coupons).build();
        } catch (Exception e) {
            return Response.status(Response.Status.INTERNAL_SERVER_ERROR)
                    .entity("{\"error\": \"Failed to fetch coupons\"}")
                    .build();
        }
    }
    
    @GET
    @Path("/{code}")
    public Response getCouponByCode(@PathParam("code") String code) {
        try {
            CouponDTO coupon = couponService.getCouponByCode(code);
            if (coupon == null) {
                return Response.status(Response.Status.NOT_FOUND)
                        .entity("{\"error\": \"Coupon not found\"}")
                        .build();
            }
            return Response.ok(coupon).build();
        } catch (Exception e) {
            return Response.status(Response.Status.INTERNAL_SERVER_ERROR)
                    .entity("{\"error\": \"Failed to fetch coupon\"}")
                    .build();
        }
    }
    
    @POST
    @Path("/validate")
    public Response validateCoupon(CouponValidationRequest request) {
        try {
            CouponDTO coupon = couponService.validateCoupon(request.getCode(), request.getOrderAmount());
            if (coupon == null) {
                return Response.status(Response.Status.NOT_FOUND)
                        .entity("{\"error\": \"Coupon not found or inactive\"}")
                        .build();
            }
            return Response.ok(coupon).build();
        } catch (Exception e) {
            return Response.status(Response.Status.INTERNAL_SERVER_ERROR)
                    .entity("{\"error\": \"Failed to validate coupon\"}")
                    .build();
        }
    }
    
    @POST
    @Path("/apply")
    public Response applyCoupon(CouponValidationRequest request) {
        try {
            CouponDTO coupon = couponService.applyCoupon(request.getCode(), request.getOrderAmount());
            return Response.ok(coupon).build();
        } catch (IllegalArgumentException e) {
            return Response.status(Response.Status.BAD_REQUEST)
                    .entity("{\"error\": \"" + e.getMessage() + "\"}")
                    .build();
        } catch (Exception e) {
            return Response.status(Response.Status.INTERNAL_SERVER_ERROR)
                    .entity("{\"error\": \"Failed to apply coupon\"}")
                    .build();
        }
    }
    
    @GET
    @Path("/valid-for-order")
    public Response getValidCouponsForOrder(@QueryParam("orderAmount") BigDecimal orderAmount) {
        try {
            if (orderAmount == null) {
                return Response.status(Response.Status.BAD_REQUEST)
                        .entity("{\"error\": \"Order amount is required\"}")
                        .build();
            }
            List<CouponDTO> coupons = couponService.getValidCouponsForOrder(orderAmount);
            return Response.ok(coupons).build();
        } catch (Exception e) {
            return Response.status(Response.Status.INTERNAL_SERVER_ERROR)
                    .entity("{\"error\": \"Failed to fetch valid coupons\"}")
                    .build();
        }
    }
    
    @POST
    public Response createCoupon(CouponDTO couponDTO) {
        try {
            CouponDTO createdCoupon = couponService.createCoupon(couponDTO);
            return Response.status(Response.Status.CREATED).entity(createdCoupon).build();
        } catch (IllegalArgumentException e) {
            return Response.status(Response.Status.BAD_REQUEST)
                    .entity("{\"error\": \"" + e.getMessage() + "\"}")
                    .build();
        } catch (Exception e) {
            return Response.status(Response.Status.INTERNAL_SERVER_ERROR)
                    .entity("{\"error\": \"Failed to create coupon\"}")
                    .build();
        }
    }
    
    @PUT
    @Path("/{id}")
    public Response updateCoupon(@PathParam("id") Long id, CouponDTO couponDTO) {
        try {
            CouponDTO updatedCoupon = couponService.updateCoupon(id, couponDTO);
            return Response.ok(updatedCoupon).build();
        } catch (IllegalArgumentException e) {
            return Response.status(Response.Status.BAD_REQUEST)
                    .entity("{\"error\": \"" + e.getMessage() + "\"}")
                    .build();
        } catch (Exception e) {
            return Response.status(Response.Status.INTERNAL_SERVER_ERROR)
                    .entity("{\"error\": \"Failed to update coupon\"}")
                    .build();
        }
    }
    
    @DELETE
    @Path("/{id}")
    public Response deleteCoupon(@PathParam("id") Long id) {
        try {
            couponService.deleteCoupon(id);
            return Response.noContent().build();
        } catch (IllegalArgumentException e) {
            return Response.status(Response.Status.NOT_FOUND)
                    .entity("{\"error\": \"" + e.getMessage() + "\"}")
                    .build();
        } catch (Exception e) {
            return Response.status(Response.Status.INTERNAL_SERVER_ERROR)
                    .entity("{\"error\": \"Failed to delete coupon\"}")
                    .build();
        }
    }
    
    // Inner class for validation requests
    public static class CouponValidationRequest {
        private String code;
        private BigDecimal orderAmount;
        
        public CouponValidationRequest() {}
        
        public String getCode() {
            return code;
        }
        
        public void setCode(String code) {
            this.code = code;
        }
        
        public BigDecimal getOrderAmount() {
            return orderAmount;
        }
        
        public void setOrderAmount(BigDecimal orderAmount) {
            this.orderAmount = orderAmount;
        }
    }
}
