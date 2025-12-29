package com.uasz.gestionpedagogique.repository;

import com.uasz.gestionpedagogique.model.Notification;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface NotificationRepository extends JpaRepository<Notification, Long> {
    List<Notification> findByDestinataireIdOrderByDateDesc(Long destinataireId);

    @Modifying
    @Query("UPDATE Notification n SET n.lu = true WHERE n.destinataireId = :userId AND n.lu = false")
    void markAllAsRead(@Param("userId") Long userId);

    @Modifying
    @Query("DELETE FROM Notification n WHERE n.destinataireId = :userId")
    void deleteAllByDestinataireId(@Param("userId") Long userId);
}
