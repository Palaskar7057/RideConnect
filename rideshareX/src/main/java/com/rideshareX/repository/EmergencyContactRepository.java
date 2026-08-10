package com.rideshareX.repository;

import com.rideshareX.entity.EmergencyContact;
import com.rideshareX.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface EmergencyContactRepository extends JpaRepository<EmergencyContact, Long> {
    List<EmergencyContact> findByUser(User user);
    List<EmergencyContact> findByUserId(Long userId);
}
