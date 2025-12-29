package com.uasz.notifications.repository;

import com.uasz.notifications.model.Notification;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface NotificationRepository extends JpaRepository<Notification, Long> {
    List<Notification> findTop20ByDestinataireIdOrderByDateCreationDesc(Long destinataireId);

    List<Notification> findByDestinataireIdAndLuFalseOrderByDateCreationDesc(Long destinataireId);

    Long countByDestinataireIdAndLuFalse(Long destinataireId);
}
