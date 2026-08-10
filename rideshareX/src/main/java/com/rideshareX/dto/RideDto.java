package com.rideshareX.dto;

import com.rideshareX.entity.Ride;
import jakarta.validation.constraints.*;
import lombok.*;
import java.time.LocalDateTime;

public class RideDto {

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class BookRideRequest {
        @NotBlank(message = "Pickup address is required")
        private String pickupAddress;

        @NotNull(message = "Pickup latitude is required")
        private Double pickupLatitude;

        @NotNull(message = "Pickup longitude is required")
        private Double pickupLongitude;

        @NotBlank(message = "Dropoff address is required")
        private String dropoffAddress;

        @NotNull(message = "Dropoff latitude is required")
        private Double dropoffLatitude;

        @NotNull(message = "Dropoff longitude is required")
        private Double dropoffLongitude;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class RideResponse {
        private Long id;
        private Long riderId;
        private String riderName;
        private Long driverId;
        private String driverName;
        private String driverPhone;
        private String vehicleNumber;
        private String vehicleModel;
        private String pickupAddress;
        private Double pickupLatitude;
        private Double pickupLongitude;
        private String dropoffAddress;
        private Double dropoffLatitude;
        private Double dropoffLongitude;
        private Ride.RideStatus status;
        private Double estimatedFare;
        private Double actualFare;
        private Double distanceKm;
        private Integer durationMinutes;
        private LocalDateTime requestedAt;
        private LocalDateTime acceptedAt;
        private LocalDateTime startedAt;
        private LocalDateTime completedAt;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class RatingRequest {
        @NotNull
        @Min(1) @Max(5)
        private Integer rating;
        private String review;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class CancelRequest {
        private String reason;
    }
}
