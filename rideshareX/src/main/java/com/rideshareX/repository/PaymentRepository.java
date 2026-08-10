package com.rideshareX.repository;

import com.rideshareX.entity.Payment;
import com.rideshareX.entity.Ride;
import com.rideshareX.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface PaymentRepository extends JpaRepository<Payment, Long> {
    Optional<Payment> findByRide(Ride ride);
    List<Payment> findByUserOrderByCreatedAtDesc(User user);
    List<Payment> findByStatus(Payment.PaymentStatus status);
}
