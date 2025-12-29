package com.uasz.gestionpedagogique.controller;

import com.uasz.gestionpedagogique.model.Notification;
import com.uasz.gestionpedagogique.service.NotificationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/pedagogie/notifications")
@CrossOrigin(origins = "*")
public class NotificationController {
    @Autowired
    private NotificationService service;

    @GetMapping("/user/{userId}")
    public List<Notification> getMyNotifications(@PathVariable Long userId) {
        return service.getNotificationsForUser(userId);
    }

    @PutMapping("/{id}/read")
    public void markAsRead(@PathVariable Long id) {
        service.markAsRead(id);
    }

    @PutMapping("/user/{userId}/read-all")
    public void markAllAsRead(@PathVariable Long userId) {
        service.markAllAsRead(userId);
    }

    @DeleteMapping("/{id}")
    public void deleteNotification(@PathVariable Long id) {
        service.deleteNotification(id);
    }

    @DeleteMapping("/user/{userId}/clear")
    public void clearAll(@PathVariable Long userId) {
        service.deleteAllForUser(userId);
    }
}
