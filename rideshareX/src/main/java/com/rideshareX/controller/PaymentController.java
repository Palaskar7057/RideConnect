package com.rideshareX.controller;

import com.rideshareX.dto.*;
import com.rideshareX.dto.PaymentDto.*;
import com.rideshareX.service.impl.PaymentServiceImpl;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/payments")
@Tag(name = "Payments", description = "Payment processing APIs")
@SecurityRequirement(name = "bearerAuth")
public class PaymentController {

    @Autowired private PaymentServiceImpl paymentService;

    @PostMapping("/pay/{userId}")
    @Operation(summary = "Process payment for a completed ride")
    public ResponseEntity<ApiResponse<PaymentResponse>> pay(
            @PathVariable Long userId,
            @Valid @RequestBody PaymentRequest req) {
        return ResponseEntity.ok(ApiResponse.success("Payment successful", paymentService.processPayment(userId, req)));
    }

    @GetMapping("/user/{userId}")
    @Operation(summary = "Get payment history for a user")
    public ResponseEntity<ApiResponse<List<PaymentResponse>>> getUserPayments(@PathVariable Long userId) {
        return ResponseEntity.ok(ApiResponse.success(paymentService.getUserPayments(userId)));
    }

    @GetMapping("/ride/{rideId}")
    @Operation(summary = "Get payment details for a ride")
    public ResponseEntity<ApiResponse<PaymentResponse>> getRidePayment(@PathVariable Long rideId) {
        return ResponseEntity.ok(ApiResponse.success(paymentService.getPaymentByRide(rideId)));
    }
}
