package com.rideshareX.dto;

import com.rideshareX.entity.Payment;
import jakarta.validation.constraints.*;
import lombok.*;
import java.time.LocalDateTime;

public class PaymentDto {

    @Data @NoArgsConstructor @AllArgsConstructor @Builder
    public static class PaymentRequest {
        @NotNull private Long rideId;
        @NotNull private Payment.PaymentMethod paymentMethod;
    }

    @Data @NoArgsConstructor @AllArgsConstructor @Builder
    public static class PaymentResponse {
        private Long id;
        private Long rideId;
        private Double amount;
        private Payment.PaymentMethod paymentMethod;
        private Payment.PaymentStatus status;
        private String transactionId;
        private LocalDateTime paidAt;
        private LocalDateTime createdAt;
    }
}
