package com.rideshareX.service.impl;

import com.rideshareX.dto.PaymentDto.*;
import com.rideshareX.entity.*;
import com.rideshareX.exception.RideShareException;
import com.rideshareX.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
public class PaymentServiceImpl {

    @Autowired private PaymentRepository paymentRepository;
    @Autowired private RideRepository rideRepository;
    @Autowired private UserRepository userRepository;

    @Transactional
    public PaymentResponse processPayment(Long userId, PaymentRequest req) {
        Ride ride = rideRepository.findById(req.getRideId())
            .orElseThrow(() -> new RideShareException("Ride not found"));
        if (ride.getStatus() != Ride.RideStatus.COMPLETED)
            throw new RideShareException("Ride must be completed before payment");
        if (!ride.getRider().getId().equals(userId))
            throw new RideShareException("Not authorized");

        Payment payment = paymentRepository.findByRide(ride)
            .orElseThrow(() -> new RideShareException("Payment record not found"));
        if (payment.getStatus() == Payment.PaymentStatus.COMPLETED)
            throw new RideShareException("Payment already completed");

        payment.setPaymentMethod(req.getPaymentMethod());
        payment.setStatus(Payment.PaymentStatus.COMPLETED);
        payment.setTransactionId("TXN-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());
        payment.setPaidAt(LocalDateTime.now());

        paymentRepository.save(payment);
        return mapToResponse(payment);
    }

    public List<PaymentResponse> getUserPayments(Long userId) {
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new RideShareException("User not found"));
        return paymentRepository.findByUserOrderByCreatedAtDesc(user)
            .stream().map(this::mapToResponse).collect(Collectors.toList());
    }

    public PaymentResponse getPaymentByRide(Long rideId) {
        Ride ride = rideRepository.findById(rideId)
            .orElseThrow(() -> new RideShareException("Ride not found"));
        Payment payment = paymentRepository.findByRide(ride)
            .orElseThrow(() -> new RideShareException("Payment not found"));
        return mapToResponse(payment);
    }

    private PaymentResponse mapToResponse(Payment p) {
        return PaymentResponse.builder()
            .id(p.getId())
            .rideId(p.getRide().getId())
            .amount(p.getAmount())
            .paymentMethod(p.getPaymentMethod())
            .status(p.getStatus())
            .transactionId(p.getTransactionId())
            .paidAt(p.getPaidAt())
            .createdAt(p.getCreatedAt())
            .build();
    }
}
