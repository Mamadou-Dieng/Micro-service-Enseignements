package com.uasz.gestionpedagogique.service;

import com.uasz.gestionpedagogique.model.Notification;
import com.uasz.gestionpedagogique.repository.NotificationRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;

@Service
@Transactional
public class NotificationService {
    @Autowired
    private NotificationRepository repository;

    public Notification createNotification(Long destinataireId, String message, String type) {
        Notification note = new Notification();
        note.setDestinataireId(destinataireId);
        note.setMessage(message);
        note.setType(type);
        return repository.save(note);
    }

    public List<Notification> getNotificationsForUser(Long userId) {
        return repository.findByDestinataireIdOrderByDateDesc(userId);
    }

    public void markAsRead(Long id) {
        repository.findById(id).ifPresent(n -> {
            n.setLu(true);
            repository.save(n);
        });
    }

    public void markAllAsRead(Long userId) {
        repository.markAllAsRead(userId);
    }

    public void deleteNotification(Long id) {
        repository.deleteById(id);
    }

    public void deleteAllForUser(Long userId) {
        repository.deleteAllByDestinataireId(userId);
    }
}
