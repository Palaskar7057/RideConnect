package com.rideshareX.controller;

import com.rideshareX.dto.*;
import com.rideshareX.dto.RideDto.*;
import com.rideshareX.service.impl.RideServiceImpl;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/rides")
@Tag(name = "Rides", description = "Ride booking and management APIs")
@SecurityRequirement(name = "bearerAuth")
public class RideController {

    @Autowired private RideServiceImpl rideService;

    @PostMapping("/book/{riderId}")
    @Operation(summary = "Book a new ride")
    public ResponseEntity<ApiResponse<RideResponse>> bookRide(
            @PathVariable Long riderId,
            @Valid @RequestBody BookRideRequest req) {
        return ResponseEntity.ok(ApiResponse.success("Ride booked", rideService.bookRide(riderId, req)));
    }

    @GetMapping("/{rideId}")
    @Operation(summary = "Get ride details by ID")
    public ResponseEntity<ApiResponse<RideResponse>> getRide(@PathVariable Long rideId) {
        return ResponseEntity.ok(ApiResponse.success(rideService.getRideById(rideId)));
    }

    @GetMapping("/rider/{riderId}/history")
    @Operation(summary = "Get ride history for a rider")
    public ResponseEntity<ApiResponse<List<RideResponse>>> getRiderHistory(@PathVariable Long riderId) {
        return ResponseEntity.ok(ApiResponse.success(rideService.getRiderHistory(riderId)));
    }

    @GetMapping("/driver/{driverId}/history")
    @Operation(summary = "Get ride history for a driver")
    public ResponseEntity<ApiResponse<List<RideResponse>>> getDriverHistory(@PathVariable Long driverId) {
        return ResponseEntity.ok(ApiResponse.success(rideService.getDriverHistory(driverId)));
    }

    @PutMapping("/{rideId}/start/{driverId}")
    @Operation(summary = "Driver starts the ride")
    public ResponseEntity<ApiResponse<RideResponse>> startRide(
            @PathVariable Long rideId, @PathVariable Long driverId) {
        return ResponseEntity.ok(ApiResponse.success("Ride started", rideService.startRide(rideId, driverId)));
    }

    @PutMapping("/{rideId}/complete/{driverId}")
    @Operation(summary = "Driver completes the ride")
    public ResponseEntity<ApiResponse<RideResponse>> completeRide(
            @PathVariable Long rideId, @PathVariable Long driverId) {
        return ResponseEntity.ok(ApiResponse.success("Ride completed", rideService.completeRide(rideId, driverId)));
    }

    @PutMapping("/{rideId}/cancel/{userId}")
    @Operation(summary = "Cancel a ride (rider or driver)")
    public ResponseEntity<ApiResponse<RideResponse>> cancelRide(
            @PathVariable Long rideId,
            @PathVariable Long userId,
            @RequestBody(required = false) CancelRequest req) {
        String reason = req != null ? req.getReason() : "Cancelled by user";
        return ResponseEntity.ok(ApiResponse.success("Ride cancelled", rideService.cancelRide(rideId, userId, reason)));
    }

    @PostMapping("/{rideId}/rate/{riderId}")
    @Operation(summary = "Rate a completed ride")
    public ResponseEntity<ApiResponse<RideResponse>> rateRide(
            @PathVariable Long rideId,
            @PathVariable Long riderId,
            @Valid @RequestBody RatingRequest req) {
        return ResponseEntity.ok(ApiResponse.success("Ride rated", rideService.rateRide(rideId, riderId, req)));
    }
}
