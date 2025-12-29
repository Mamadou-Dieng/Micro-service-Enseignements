package com.uasz.auth.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
public class EmailService {

    private static final Logger logger = LoggerFactory.getLogger(EmailService.class);
    private final JavaMailSender mailSender;

    @Value("${spring.mail.username}")
    private String senderEmail;

    public EmailService(JavaMailSender mailSender) {
        this.mailSender = mailSender;
    }

    public void sendLoginInfo(String toEmail, String tempPassword) {
        logger.info("Envoi d'email de connexion à : {}", toEmail);

        SimpleMailMessage message = new SimpleMailMessage();
        message.setFrom(senderEmail != null ? senderEmail : "no-reply@uasz.sn");
        message.setTo(toEmail);
        message.setSubject("Bienvenue à l'UASZ - Vos informations de connexion");

        String content = String.format(
                "Bonjour,\n\n" +
                        "Nous avons le plaisir de vous informer que votre compte utilisateur pour la plateforme de Gestion des Enseignements de l'UASZ a été créé avec succès.\n\n"
                        +
                        "Voici vos identifiants de connexion :\n" +
                        "═══════════════════════════════════════\n" +
                        "👤 Identifiant : %s\n" +
                        "🔑 Mot de passe temporaire : %s\n" +
                        "═══════════════════════════════════════\n\n" +
                        "⚠️ Pour des raisons de sécurité, vous serez invité à changer ce mot de passe lors de votre première connexion.\n\n"
                        +
                        "Accédez à la plateforme ici : http://localhost:3000\n\n" +
                        "Cordialement,\n" +
                        "L'équipe UASZ\n" +
                        "\"L'excellence, ma référence\"",
                toEmail, tempPassword);

        message.setText(content);

        try {
            mailSender.send(message);
            logger.info("Email de bienvenue envoyé avec succès à {}", toEmail);
        } catch (Exception e) {
            logger.error("Erreur lors de l'envoi de l'email à {} : {}", toEmail, e.getMessage());
        }
    }
}
