package com.rideshareX.repository;

import com.rideshareX.entity.Driver;
import com.rideshareX.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface DriverRepository extends JpaRepository<Driver, Long> {
    Optional<Driver> findByUser(User user);
    Optional<Driver> findByUserId(Long userId);
    boolean existsByLicenseNumber(String licenseNumber);
    boolean existsByVehicleNumber(String vehicleNumber);

    @Query("SELECT d FROM Driver d WHERE d.status = 'ONLINE' AND d.verificationStatus = 'VERIFIED'")
    List<Driver> findAvailableDrivers();

    List<Driver> findByStatus(Driver.DriverStatus status);
    List<Driver> findByVerificationStatus(Driver.VerificationStatus verificationStatus);
}
