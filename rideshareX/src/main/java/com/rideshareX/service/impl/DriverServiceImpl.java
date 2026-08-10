package com.rideshareX.service.impl;

import com.rideshareX.dto.DriverDto.*;
import com.rideshareX.entity.*;
import com.rideshareX.exception.RideShareException;
import com.rideshareX.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class DriverServiceImpl {

    @Autowired private DriverRepository driverRepository;
    @Autowired private UserRepository userRepository;

    @Transactional
    public DriverResponse registerDriver(Long userId, RegisterDriverRequest req) {
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new RideShareException("User not found"));
        if (user.getRole() != User.Role.DRIVER)
            throw new RideShareException("User is not registered as a driver");
        if (driverRepository.findByUser(user).isPresent())
            throw new RideShareException("Driver profile already exists");
        if (driverRepository.existsByLicenseNumber(req.getLicenseNumber()))
            throw new RideShareException("License number already registered");
        if (driverRepository.existsByVehicleNumber(req.getVehicleNumber()))
            throw new RideShareException("Vehicle number already registered");

        Driver driver = Driver.builder()
            .user(user)
            .licenseNumber(req.getLicenseNumber())
            .vehicleNumber(req.getVehicleNumber())
            .vehicleModel(req.getVehicleModel())
            .vehicleColor(req.getVehicleColor())
            .build();

        driverRepository.save(driver);
        return mapToResponse(driver);
    }

    public DriverResponse getDriver(Long driverId) {
        return mapToResponse(findDriver(driverId));
    }

    public DriverResponse getDriverByUserId(Long userId) {
        Driver driver = driverRepository.findByUserId(userId)
            .orElseThrow(() -> new RideShareException("Driver profile not found"));
        return mapToResponse(driver);
    }

    public List<DriverResponse> getAllDrivers() {
        return driverRepository.findAll().stream().map(this::mapToResponse).collect(Collectors.toList());
    }

    public List<DriverResponse> getAvailableDrivers() {
        return driverRepository.findAvailableDrivers().stream().map(this::mapToResponse).collect(Collectors.toList());
    }

    @Transactional
    public DriverResponse updateLocation(Long driverId, LocationUpdateRequest req) {
        Driver driver = findDriver(driverId);
        driver.setCurrentLatitude(req.getLatitude());
        driver.setCurrentLongitude(req.getLongitude());
        driverRepository.save(driver);
        return mapToResponse(driver);
    }

    @Transactional
    public DriverResponse updateStatus(Long driverId, StatusUpdateRequest req) {
        Driver driver = findDriver(driverId);
        driver.setStatus(req.getStatus());
        driverRepository.save(driver);
        return mapToResponse(driver);
    }

    @Transactional
    public DriverResponse verifyDriver(Long driverId, Driver.VerificationStatus status) {
        Driver driver = findDriver(driverId);
        driver.setVerificationStatus(status);
        driverRepository.save(driver);
        return mapToResponse(driver);
    }

    private Driver findDriver(Long id) {
        return driverRepository.findById(id)
            .orElseThrow(() -> new RideShareException("Driver not found: " + id));
    }

    private DriverResponse mapToResponse(Driver d) {
        return DriverResponse.builder()
            .id(d.getId())
            .userId(d.getUser().getId())
            .name(d.getUser().getName())
            .email(d.getUser().getEmail())
            .phone(d.getUser().getPhone())
            .licenseNumber(d.getLicenseNumber())
            .vehicleNumber(d.getVehicleNumber())
            .vehicleModel(d.getVehicleModel())
            .vehicleColor(d.getVehicleColor())
            .status(d.getStatus())
            .verificationStatus(d.getVerificationStatus())
            .currentLatitude(d.getCurrentLatitude())
            .currentLongitude(d.getCurrentLongitude())
            .totalEarnings(d.getTotalEarnings())
            .rating(d.getRating())
            .totalTrips(d.getTotalTrips())
            .build();
    }
}
