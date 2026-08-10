package com.rideshareX.controller;

import com.rideshareX.dto.*;
import com.rideshareX.dto.DriverDto.*;
import com.rideshareX.entity.Driver;
import com.rideshareX.service.impl.DriverServiceImpl;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/drivers")
@Tag(name = "Drivers", description = "Driver management APIs")
@SecurityRequirement(name = "bearerAuth")
public class DriverController {

    @Autowired private DriverServiceImpl driverService;

    @PostMapping("/register/{userId}")
    @Operation(summary = "Register driver profile (vehicle & license details)")
    public ResponseEntity<ApiResponse<DriverResponse>> register(
            @PathVariable Long userId,
            @Valid @RequestBody RegisterDriverRequest req) {
        return ResponseEntity.ok(ApiResponse.success("Driver registered", driverService.registerDriver(userId, req)));
    }

    @GetMapping("/{driverId}")
    @Operation(summary = "Get driver by ID")
    public ResponseEntity<ApiResponse<DriverResponse>> getDriver(@PathVariable Long driverId) {
        return ResponseEntity.ok(ApiResponse.success(driverService.getDriver(driverId)));
    }

    @GetMapping("/user/{userId}")
    @Operation(summary = "Get driver profile by user ID")
    public ResponseEntity<ApiResponse<DriverResponse>> getDriverByUser(@PathVariable Long userId) {
        return ResponseEntity.ok(ApiResponse.success(driverService.getDriverByUserId(userId)));
    }

    @GetMapping("/available")
    @Operation(summary = "Get all available (online & verified) drivers")
    public ResponseEntity<ApiResponse<List<DriverResponse>>> getAvailable() {
        return ResponseEntity.ok(ApiResponse.success(driverService.getAvailableDrivers()));
    }

    @PutMapping("/{driverId}/location")
    @Operation(summary = "Update driver location (GPS coordinates)")
    public ResponseEntity<ApiResponse<DriverResponse>> updateLocation(
            @PathVariable Long driverId,
            @Valid @RequestBody LocationUpdateRequest req) {
        return ResponseEntity.ok(ApiResponse.success("Location updated", driverService.updateLocation(driverId, req)));
    }

    @PutMapping("/{driverId}/status")
    @Operation(summary = "Update driver status (ONLINE/OFFLINE)")
    public ResponseEntity<ApiResponse<DriverResponse>> updateStatus(
            @PathVariable Long driverId,
            @Valid @RequestBody StatusUpdateRequest req) {
        return ResponseEntity.ok(ApiResponse.success("Status updated", driverService.updateStatus(driverId, req)));
    }
}
