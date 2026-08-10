package com.rideshareX.dto;

import com.rideshareX.entity.Driver;
import jakarta.validation.constraints.*;
import lombok.*;

public class DriverDto {

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class RegisterDriverRequest {
        @NotBlank(message = "License number is required")
        private String licenseNumber;

        @NotBlank(message = "Vehicle number is required")
        private String vehicleNumber;

        @NotBlank(message = "Vehicle model is required")
        private String vehicleModel;

        @NotBlank(message = "Vehicle color is required")
        private String vehicleColor;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class DriverResponse {
        private Long id;
        private Long userId;
        private String name;
        private String email;
        private String phone;
        private String licenseNumber;
        private String vehicleNumber;
        private String vehicleModel;
        private String vehicleColor;
        private Driver.DriverStatus status;
        private Driver.VerificationStatus verificationStatus;
        private Double currentLatitude;
        private Double currentLongitude;
        private Double totalEarnings;
        private Double rating;
        private Integer totalTrips;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class LocationUpdateRequest {
        @NotNull private Double latitude;
        @NotNull private Double longitude;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class StatusUpdateRequest {
        @NotNull private Driver.DriverStatus status;
    }
}
