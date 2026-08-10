package com.rideshareX.repository;

import com.rideshareX.entity.Ride;
import com.rideshareX.entity.Driver;
import com.rideshareX.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface RideRepository extends JpaRepository<Ride, Long> {
    List<Ride> findByRiderOrderByRequestedAtDesc(User rider);
    List<Ride> findByDriverOrderByRequestedAtDesc(Driver driver);
    List<Ride> findByStatus(Ride.RideStatus status);
    Optional<Ride> findByDriverAndStatus(Driver driver, Ride.RideStatus status);
    Optional<Ride> findByRiderAndStatus(User rider, Ride.RideStatus status);
    long countByRiderAndStatus(User rider, Ride.RideStatus status);
}
