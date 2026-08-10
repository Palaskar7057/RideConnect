package com.rideshareX.controller;

import com.rideshareX.dto.*;
import com.rideshareX.dto.DriverDto.DriverResponse;
import com.rideshareX.entity.Driver;
import com.rideshareX.service.impl.DriverServiceImpl;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin")
@Tag(name = "Admin", description = "Admin-only management APIs")
@SecurityRequirement(name = "bearerAuth")
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {

    @Autowired private DriverServiceImpl driverService;

    @GetMapping("/drivers")
    @Operation(summary = "Get all drivers")
    public ResponseEntity<ApiResponse<List<DriverResponse>>> getAllDrivers() {
        return ResponseEntity.ok(ApiResponse.success(driverService.getAllDrivers()));
    }

    @PutMapping("/drivers/{driverId}/verify")
    @Operation(summary = "Verify or reject a driver")
    public ResponseEntity<ApiResponse<DriverResponse>> verifyDriver(
            @PathVariable Long driverId,
            @RequestParam Driver.VerificationStatus status) {
        return ResponseEntity.ok(ApiResponse.success("Driver verification updated",
            driverService.verifyDriver(driverId, status)));
    }
}
