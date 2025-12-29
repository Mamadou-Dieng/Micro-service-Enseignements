package com.uasz.notifications.controller;

import com.uasz.notifications.enums.TypeNotification;
import com.uasz.notifications.model.Notification;
import com.uasz.notifications.service.NotificationService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/notifications")
@RequiredArgsConstructor
public class NotificationController {

    private final NotificationService notificationService;

    @PostMapping
    public ResponseEntity<Notification> create(@RequestBody Notification notif) {
        return ResponseEntity.ok(notificationService.creerNotification(
                notif.getDestinataireId(), notif.getType(), notif.getTitre(), notif.getMessage(), notif.getLien()));
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<List<Notification>> getUserNotifications(@PathVariable Long userId) {
        return ResponseEntity.ok(notificationService.getNotifications(userId));
    }

    @GetMapping("/user/{userId}/count-unread")
    public ResponseEntity<Long> countUnread(@PathVariable Long userId) {
        return ResponseEntity.ok(notificationService.countNonLues(userId));
    }

    @PutMapping("/{id}/read")
    public ResponseEntity<Void> markAsRead(@PathVariable Long id) {
        notificationService.marquerCommeLu(id);
        return ResponseEntity.ok().build();
    }
}
