package com.uasz.notifications.service;

import com.uasz.notifications.enums.TypeNotification;
import com.uasz.notifications.model.Notification;
import com.uasz.notifications.repository.NotificationRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class NotificationService {

    private final NotificationRepository notificationRepository;
    private final org.springframework.mail.javamail.JavaMailSender mailSender;

    @Transactional
    public Notification creerNotification(Long destinataireId, TypeNotification type, String titre, String message,
            String lien) {
        Notification notification = new Notification(destinataireId, type, titre, message, lien);
        return notificationRepository.save(notification);
    }

    public void sendEmail(String to, String subject, String text) {
        org.springframework.mail.SimpleMailMessage message = new org.springframework.mail.SimpleMailMessage();
        message.setTo(to);
        message.setSubject(subject);
        message.setText(text);
        try {
            // message.setFrom("..."); // Optional, configured in properties usually
            mailSender.send(message);
            System.out.println("Email envoyé avec succès à " + to);
        } catch (Exception e) {
            System.err.println("Erreur lors de l'envoi de l'email à " + to + ": " + e.getMessage());
            e.printStackTrace();
            throw new RuntimeException("Erreur d'envoi d'email: " + e.getMessage());
        }
    }

    public List<Notification> getNotifications(Long userId) {
        return notificationRepository.findTop20ByDestinataireIdOrderByDateCreationDesc(userId);
    }

    public Long countNonLues(Long userId) {
        return notificationRepository.countByDestinataireIdAndLuFalse(userId);
    }

    @Transactional
    public void marquerCommeLu(Long id) {
        notificationRepository.findById(id).ifPresent(n -> {
            n.setLu(true);
            notificationRepository.save(n);
        });
    }

    @Transactional
    public void marquerToutCommeLu(Long userId) {
        List<Notification> list = notificationRepository.findByDestinataireIdAndLuFalseOrderByDateCreationDesc(userId);
        list.forEach(n -> n.setLu(true));
        notificationRepository.saveAll(list);
    }
}
