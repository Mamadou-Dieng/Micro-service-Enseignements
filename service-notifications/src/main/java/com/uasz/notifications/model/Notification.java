package com.uasz.notifications.model;

import com.uasz.notifications.enums.TypeNotification;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Entity
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Notification {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private Long destinataireId; // ID reference to User in Auth/UAA Service

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private TypeNotification type;

    @Column(nullable = false)
    private String titre;

    @Column(length = 500)
    private String message;

    private String lien;

    private boolean lu = false;

    private LocalDateTime dateCreation = LocalDateTime.now();

    private Long emetteurId; // ID reference to User in Auth/UAA Service

    public Notification(Long destinataireId, TypeNotification type, String titre, String message, String lien) {
        this.destinataireId = destinataireId;
        this.type = type;
        this.titre = titre;
        this.message = message;
        this.lien = lien;
        this.dateCreation = LocalDateTime.now();
    }
}
