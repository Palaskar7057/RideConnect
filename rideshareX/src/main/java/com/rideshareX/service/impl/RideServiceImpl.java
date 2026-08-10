package com.rideshareX.service.impl;

import com.rideshareX.dto.RideDto.*;
import com.rideshareX.entity.*;
import com.rideshareX.exception.RideShareException;
import com.rideshareX.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class RideServiceImpl {

    @Autowired private RideRepository rideRepository;
    @Autowired private UserRepository userRepository;
    @Autowired private DriverRepository driverRepository;
    @Autowired private PaymentRepository paymentRepository;

    @Transactional
    public RideResponse bookRide(Long riderId, BookRideRequest req) {
        User rider = userRepository.findById(riderId)
            .orElseThrow(() -> new RideShareException("Rider not found"));

        // Check no active ride
        rideRepository.findByRiderAndStatus(rider, Ride.RideStatus.REQUESTED).ifPresent(r -> {
            throw new RideShareException("You already have an active ride request");
        });

        double distance = calculateDistance(
            req.getPickupLatitude(), req.getPickupLongitude(),
            req.getDropoffLatitude(), req.getDropoffLongitude());
        double estimatedFare = calculateFare(distance);

        // Find nearest available driver
        List<Driver> available = driverRepository.findAvailableDrivers();
        Driver assignedDriver = available.isEmpty() ? null : findNearestDriver(available,
            req.getPickupLatitude(), req.getPickupLongitude());

        Ride ride = Ride.builder()
            .rider(rider)
            .driver(assignedDriver)
            .pickupAddress(req.getPickupAddress())
            .pickupLatitude(req.getPickupLatitude())
            .pickupLongitude(req.getPickupLongitude())
            .dropoffAddress(req.getDropoffAddress())
            .dropoffLatitude(req.getDropoffLatitude())
            .dropoffLongitude(req.getDropoffLongitude())
            .estimatedFare(estimatedFare)
            .distanceKm(distance)
            .status(assignedDriver != null ? Ride.RideStatus.ACCEPTED : Ride.RideStatus.REQUESTED)
            .acceptedAt(assignedDriver != null ? LocalDateTime.now() : null)
            .build();

        if (assignedDriver != null) {
            assignedDriver.setStatus(Driver.DriverStatus.ON_TRIP);
            driverRepository.save(assignedDriver);
        }

        rideRepository.save(ride);
        return mapToResponse(ride);
    }

    public RideResponse getRideById(Long rideId) {
        return mapToResponse(findRide(rideId));
    }

    public List<RideResponse> getRiderHistory(Long riderId) {
        User rider = userRepository.findById(riderId)
            .orElseThrow(() -> new RideShareException("Rider not found"));
        return rideRepository.findByRiderOrderByRequestedAtDesc(rider)
            .stream().map(this::mapToResponse).collect(Collectors.toList());
    }

    public List<RideResponse> getDriverHistory(Long driverId) {
        Driver driver = driverRepository.findById(driverId)
            .orElseThrow(() -> new RideShareException("Driver not found"));
        return rideRepository.findByDriverOrderByRequestedAtDesc(driver)
            .stream().map(this::mapToResponse).collect(Collectors.toList());
    }

    @Transactional
    public RideResponse startRide(Long rideId, Long driverId) {
        Ride ride = findRide(rideId);
        if (ride.getDriver() == null || !ride.getDriver().getId().equals(driverId))
            throw new RideShareException("Not authorized for this ride");
        if (ride.getStatus() != Ride.RideStatus.ACCEPTED)
            throw new RideShareException("Ride is not in ACCEPTED state");

        ride.setStatus(Ride.RideStatus.STARTED);
        ride.setStartedAt(LocalDateTime.now());
        rideRepository.save(ride);
        return mapToResponse(ride);
    }

    @Transactional
    public RideResponse completeRide(Long rideId, Long driverId) {
        Ride ride = findRide(rideId);
        if (ride.getDriver() == null || !ride.getDriver().getId().equals(driverId))
            throw new RideShareException("Not authorized for this ride");
        if (ride.getStatus() != Ride.RideStatus.STARTED)
            throw new RideShareException("Ride is not in STARTED state");

        ride.setStatus(Ride.RideStatus.COMPLETED);
        ride.setCompletedAt(LocalDateTime.now());
        ride.setActualFare(ride.getEstimatedFare());

        // Free up driver
        Driver driver = ride.getDriver();
        driver.setStatus(Driver.DriverStatus.ONLINE);
        driver.setTotalTrips(driver.getTotalTrips() + 1);
        driver.setTotalEarnings(driver.getTotalEarnings() + ride.getActualFare() * 0.8);
        driverRepository.save(driver);

        // Auto-create payment record
        Payment payment = Payment.builder()
            .ride(ride).user(ride.getRider())
            .amount(ride.getActualFare())
            .status(Payment.PaymentStatus.PENDING)
            .build();
        paymentRepository.save(payment);

        rideRepository.save(ride);
        return mapToResponse(ride);
    }

    @Transactional
    public RideResponse cancelRide(Long rideId, Long userId, String reason) {
        Ride ride = findRide(rideId);
        if (ride.getStatus() == Ride.RideStatus.COMPLETED || ride.getStatus() == Ride.RideStatus.CANCELLED)
            throw new RideShareException("Cannot cancel a completed/cancelled ride");

        ride.setStatus(Ride.RideStatus.CANCELLED);
        ride.setCancelledAt(LocalDateTime.now());
        ride.setCancellationReason(reason);

        if (ride.getDriver() != null) {
            Driver driver = ride.getDriver();
            driver.setStatus(Driver.DriverStatus.ONLINE);
            driverRepository.save(driver);
        }

        rideRepository.save(ride);
        return mapToResponse(ride);
    }

    @Transactional
    public RideResponse rateRide(Long rideId, Long riderId, RatingRequest req) {
        Ride ride = findRide(rideId);
        if (!ride.getRider().getId().equals(riderId))
            throw new RideShareException("Not authorized");
        if (ride.getStatus() != Ride.RideStatus.COMPLETED)
            throw new RideShareException("Can only rate completed rides");

        ride.setRiderRating(req.getRating());
        ride.setRiderReview(req.getReview());

        if (ride.getDriver() != null) {
            Driver driver = ride.getDriver();
            double newRating = (driver.getRating() * driver.getTotalTrips() + req.getRating())
                / (driver.getTotalTrips() + 1.0);
            driver.setRating(Math.round(newRating * 10.0) / 10.0);
            driverRepository.save(driver);
        }

        rideRepository.save(ride);
        return mapToResponse(ride);
    }

    // ---- Helpers ----

    private Ride findRide(Long id) {
        return rideRepository.findById(id)
            .orElseThrow(() -> new RideShareException("Ride not found with id: " + id));
    }

    private double calculateDistance(double lat1, double lon1, double lat2, double lon2) {
        double R = 6371;
        double dLat = Math.toRadians(lat2 - lat1);
        double dLon = Math.toRadians(lon2 - lon1);
        double a = Math.sin(dLat / 2) * Math.sin(dLat / 2)
            + Math.cos(Math.toRadians(lat1)) * Math.cos(Math.toRadians(lat2))
            * Math.sin(dLon / 2) * Math.sin(dLon / 2);
        double c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        return Math.round(R * c * 10.0) / 10.0;
    }

    private double calculateFare(double distanceKm) {
        double baseFare = 30.0;
        double perKm = 12.0;
        return Math.round((baseFare + perKm * distanceKm) * 100.0) / 100.0;
    }

    private Driver findNearestDriver(List<Driver> drivers, double lat, double lon) {
        return drivers.stream()
            .filter(d -> d.getCurrentLatitude() != null && d.getCurrentLongitude() != null)
            .min((a, b) -> {
                double da = calculateDistance(lat, lon, a.getCurrentLatitude(), a.getCurrentLongitude());
                double db = calculateDistance(lat, lon, b.getCurrentLatitude(), b.getCurrentLongitude());
                return Double.compare(da, db);
            }).orElse(drivers.get(0));
    }

    private RideResponse mapToResponse(Ride ride) {
        RideResponse r = new RideResponse();
        r.setId(ride.getId());
        r.setRiderId(ride.getRider().getId());
        r.setRiderName(ride.getRider().getName());
        if (ride.getDriver() != null) {
            r.setDriverId(ride.getDriver().getId());
            r.setDriverName(ride.getDriver().getUser().getName());
            r.setDriverPhone(ride.getDriver().getUser().getPhone());
            r.setVehicleNumber(ride.getDriver().getVehicleNumber());
            r.setVehicleModel(ride.getDriver().getVehicleModel());
        }
        r.setPickupAddress(ride.getPickupAddress());
        r.setPickupLatitude(ride.getPickupLatitude());
        r.setPickupLongitude(ride.getPickupLongitude());
        r.setDropoffAddress(ride.getDropoffAddress());
        r.setDropoffLatitude(ride.getDropoffLatitude());
        r.setDropoffLongitude(ride.getDropoffLongitude());
        r.setStatus(ride.getStatus());
        r.setEstimatedFare(ride.getEstimatedFare());
        r.setActualFare(ride.getActualFare());
        r.setDistanceKm(ride.getDistanceKm());
        r.setDurationMinutes(ride.getDurationMinutes());
        r.setRequestedAt(ride.getRequestedAt());
        r.setAcceptedAt(ride.getAcceptedAt());
        r.setStartedAt(ride.getStartedAt());
        r.setCompletedAt(ride.getCompletedAt());
        return r;
    }
}
