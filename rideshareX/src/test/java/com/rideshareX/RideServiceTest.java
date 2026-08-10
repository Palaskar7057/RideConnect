package com.rideshareX;

import com.rideshareX.dto.RideDto.*;
import com.rideshareX.entity.*;
import com.rideshareX.exception.RideShareException;
import com.rideshareX.repository.*;
import com.rideshareX.service.impl.RideServiceImpl;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.*;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
public class RideServiceTest {

    @InjectMocks private RideServiceImpl rideService;
    @Mock private RideRepository rideRepository;
    @Mock private UserRepository userRepository;
    @Mock private DriverRepository driverRepository;
    @Mock private PaymentRepository paymentRepository;

    @Test
    public void testBookRide_NoDriverAvailable() {
        User rider = User.builder().id(1L).name("Rider").email("r@r.com")
            .phone("9000000001").role(User.Role.RIDER).build();

        when(userRepository.findById(1L)).thenReturn(Optional.of(rider));
        when(rideRepository.findByRiderAndStatus(any(), any())).thenReturn(Optional.empty());
        when(driverRepository.findAvailableDrivers()).thenReturn(List.of());
        when(rideRepository.save(any())).thenAnswer(inv -> {
            Ride r = inv.getArgument(0);
            r = Ride.builder().id(10L).rider(rider).status(Ride.RideStatus.REQUESTED)
                .pickupAddress(r.getPickupAddress()).pickupLatitude(r.getPickupLatitude())
                .pickupLongitude(r.getPickupLongitude()).dropoffAddress(r.getDropoffAddress())
                .dropoffLatitude(r.getDropoffLatitude()).dropoffLongitude(r.getDropoffLongitude())
                .estimatedFare(r.getEstimatedFare()).distanceKm(r.getDistanceKm()).build();
            return r;
        });

        BookRideRequest req = new BookRideRequest(
            "Pune Station", 18.5204, 73.8567,
            "Hinjewadi", 18.5912, 73.7389);

        RideResponse response = rideService.bookRide(1L, req);

        assertNotNull(response);
        assertEquals(Ride.RideStatus.REQUESTED, response.getStatus());
    }

    @Test
    public void testBookRide_UserNotFound() {
        when(userRepository.findById(99L)).thenReturn(Optional.empty());

        assertThrows(RideShareException.class, () ->
            rideService.bookRide(99L, new BookRideRequest(
                "A", 0.0, 0.0, "B", 1.0, 1.0)));
    }

    @Test
    public void testGetRideById_NotFound() {
        when(rideRepository.findById(999L)).thenReturn(Optional.empty());
        assertThrows(RideShareException.class, () -> rideService.getRideById(999L));
    }

    @Test
    public void testCancelRide_AlreadyCompleted() {
        User rider = User.builder().id(1L).name("R").email("r@r.com")
            .phone("9000000002").role(User.Role.RIDER).build();
        Ride completedRide = Ride.builder().id(1L).rider(rider)
            .status(Ride.RideStatus.COMPLETED).build();

        when(rideRepository.findById(1L)).thenReturn(Optional.of(completedRide));

        assertThrows(RideShareException.class, () ->
            rideService.cancelRide(1L, 1L, "No reason"));
    }
}
