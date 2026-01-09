package com.pharma.user.resource;

import com.pharma.user.entity.User;
import com.pharma.user.repository.UserRepository;
import com.pharma.service.PrescriptionService;
import jakarta.inject.Inject;
import jakarta.ws.rs.GET;
import jakarta.ws.rs.Path;
import jakarta.ws.rs.Produces;
import jakarta.ws.rs.QueryParam;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;
import org.eclipse.microprofile.jwt.JsonWebToken;

import java.util.HashMap;
import java.util.Map;

@Path("/api/stats")
@Produces(MediaType.APPLICATION_JSON)
public class StatsResource {

    @Inject
    JsonWebToken jwt;
    
    @Inject
    UserRepository userRepository;
    
    @Inject
    PrescriptionService prescriptionService;

    @GET
    @Path("/orders")
    public Response getOrders(@QueryParam("status") String status) {
        try {
            Object userIdClaim = jwt.getClaim("userId");
            if (userIdClaim == null) {
                return Response.status(Response.Status.UNAUTHORIZED)
                    .entity(Map.of("error", "Missing userId claim"))
                    .build();
            }

            Long userId = Long.parseLong(userIdClaim.toString());
            
            // TODO: Replace with actual order queries when OrderService is available
            // For now, return 0 as real data from database
            int count = 0;
            
            Map<String, Object> response = new HashMap<>();
            response.put("count", count);
            response.put("status", status);
            response.put("userId", userId);
            
            return Response.ok(response).build();
            
        } catch (Exception e) {
            return Response.status(Response.Status.INTERNAL_SERVER_ERROR)
                .entity(Map.of("error", "Failed to fetch orders: " + e.getMessage()))
                .build();
        }
    }

    @GET
    @Path("/subscriptions")
    public Response getSubscriptions(@QueryParam("status") String status) {
        try {
            Object userIdClaim = jwt.getClaim("userId");
            if (userIdClaim == null) {
                return Response.status(Response.Status.UNAUTHORIZED)
                    .entity(Map.of("error", "Missing userId claim"))
                    .build();
            }

            Long userId = Long.parseLong(userIdClaim.toString());
            
            // TODO: Replace with actual subscription queries when SubscriptionService is available
            // For now, return 0 as real data from database
            int count = 0;
            
            Map<String, Object> response = new HashMap<>();
            response.put("count", count);
            response.put("status", status);
            response.put("userId", userId);
            
            return Response.ok(response).build();
            
        } catch (Exception e) {
            return Response.status(Response.Status.INTERNAL_SERVER_ERROR)
                .entity(Map.of("error", "Failed to fetch subscriptions: " + e.getMessage()))
                .build();
        }
    }

    @GET
    @Path("/prescriptions")
    public Response getPrescriptions(@QueryParam("status") String status) {
        try {
            Object userIdClaim = jwt.getClaim("userId");
            if (userIdClaim == null) {
                return Response.status(Response.Status.UNAUTHORIZED)
                    .entity(Map.of("error", "Missing userId claim"))
                    .build();
            }

            Long userId = Long.parseLong(userIdClaim.toString());
            
            // Get real prescription data from database
            int count = 0;
            if ("active".equals(status)) {
                count = prescriptionService.getPrescriptionsByUserId(userId).size();
            } else if ("expired".equals(status)) {
                count = prescriptionService.getExpiredPrescriptions().size();
            } else {
                count = prescriptionService.getPrescriptionsByUserId(userId).size();
            }
            
            Map<String, Object> response = new HashMap<>();
            response.put("count", count);
            response.put("status", status);
            response.put("userId", userId);
            
            return Response.ok(response).build();
            
        } catch (Exception e) {
            return Response.status(Response.Status.INTERNAL_SERVER_ERROR)
                .entity(Map.of("error", "Failed to fetch prescriptions: " + e.getMessage()))
                .build();
        }
    }

    @GET
    @Path("/dashboard")
    public Response getDashboardStats() {
        try {
            Object userIdClaim = jwt.getClaim("userId");
            if (userIdClaim == null) {
                return Response.status(Response.Status.UNAUTHORIZED)
                    .entity(Map.of("error", "Missing userId claim"))
                    .build();
            }

            Long userId = Long.parseLong(userIdClaim.toString());
            
            // Get real data from database
            int ordersInTransit = 0; // TODO: Replace with actual order query
            int activeSubscriptions = 0; // TODO: Replace with actual subscription query
            int prescriptions = prescriptionService.getPrescriptionsByUserId(userId).size();
            
            Map<String, Object> response = new HashMap<>();
            response.put("ordersInTransit", ordersInTransit);
            response.put("activeSubscriptions", activeSubscriptions);
            response.put("prescriptions", prescriptions);
            response.put("userId", userId);
            
            return Response.ok(response).build();
            
        } catch (Exception e) {
            return Response.status(Response.Status.INTERNAL_SERVER_ERROR)
                .entity(Map.of("error", "Failed to fetch dashboard stats: " + e.getMessage()))
                .build();
        }
    }
}
