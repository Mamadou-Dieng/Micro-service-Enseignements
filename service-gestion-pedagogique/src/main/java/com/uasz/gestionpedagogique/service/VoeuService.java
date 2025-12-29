package com.uasz.gestionpedagogique.service;

import com.uasz.gestionpedagogique.model.Voeu;
import com.uasz.gestionpedagogique.enums.StatutChoix;
import com.uasz.gestionpedagogique.enums.TypeEnseignement;
import com.uasz.gestionpedagogique.repository.VoeuRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import lombok.RequiredArgsConstructor;
import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class VoeuService {

    private final VoeuRepository voeuRepository;
    private final NotificationService notificationService;
    private final com.uasz.gestionpedagogique.client.PlanificationClient planificationClient;
    private final com.uasz.gestionpedagogique.client.EnseignantClient enseignantClient;
    private final RepartitionService repartitionService;

    private Long getUtilisateurId(Long enseignantId) {
        try {
            com.uasz.gestionpedagogique.dto.EnseignantDTO dto = enseignantClient.getEnseignantById(enseignantId);
            return dto != null ? dto.getUtilisateurId() : enseignantId;
        } catch (Exception e) {
            return enseignantId; // Fallback
        }
    }

    @Transactional
    public void soumettreVoeu(Long enseignantId, Long ecId, List<TypeEnseignement> types, String commentaire,
            boolean isAdminAction) {
        for (TypeEnseignement type : types) {
            if (voeuRepository.existsByEnseignantIdAndEcIdAndType(enseignantId, ecId, type)) {
                continue; // On ignore si déjà existant pour ce type
            }
            Voeu voeu = new Voeu();
            voeu.setEnseignantId(enseignantId);
            voeu.setEcId(ecId);
            voeu.setType(type);
            voeu.setCommentaire(commentaire);

            if (isAdminAction) {
                voeu.setStatut(StatutChoix.VALIDE);
                Voeu saved = voeuRepository.save(voeu);

                // Notification Enseignant (Il a été choisi directement par l'admin)
                notificationService.createNotification(getUtilisateurId(enseignantId),
                        "L'administration vous a affecté au créneau " + type + " de l'EC (ID #" + ecId + ").",
                        "DECISION_PRISE");

                // Validation automatique (synchro auto avec emploi du temps et refus des
                // conflits)
                finaliserValidation(saved);
            } else {
                voeu.setStatut(StatutChoix.SOUMIS);
                voeuRepository.save(voeu);

                // Notification Admin
                notificationService.createNotification(1L,
                        "Nouvelle candidature : Un enseignant a postulé pour " + type + " de l'EC #" + ecId,
                        "CHOIX_SOUMIS");
            }
        }
    }

    private void finaliserValidation(Voeu voeu) {
        // 1. Mise à jour de l'emploi du temps (Automatique) via PlanificationClient
        try {
            planificationClient.autoUpdateTeacher(voeu.getEcId(), voeu.getType().toString(), voeu.getEnseignantId());
        } catch (Exception e) {
            System.err.println("Erreur de synchro Emploi du temps: " + e.getMessage());
        }

        // 2. Création/Mise à jour des Répartitions (Gestion Pédagogique)
        try {
            List<com.uasz.gestionpedagogique.dto.EnseignementDTO> enseignements = planificationClient
                    .getEnseignementsForRepartition(voeu.getEcId(), voeu.getType().toString());

            for (com.uasz.gestionpedagogique.dto.EnseignementDTO ens : enseignements) {
                // Vérifier si une répartition existe déjà pour cet Enseignement et ce Type
                List<com.uasz.gestionpedagogique.model.Repartition> existingList = repartitionService
                        .getAllRepartitions().stream()
                        .filter(r -> r.getEnseignementId().equals(ens.getId()) && r.getType() == voeu.getType())
                        .collect(java.util.stream.Collectors.toList());

                if (!existingList.isEmpty()) {
                    // Update existing
                    for (com.uasz.gestionpedagogique.model.Repartition r : existingList) {
                        r.setEnseignantId(voeu.getEnseignantId());
                        repartitionService.updateRepartition(r.getId(), r);
                    }
                } else {
                    // Create new
                    com.uasz.gestionpedagogique.model.Repartition newRep = new com.uasz.gestionpedagogique.model.Repartition();
                    newRep.setEnseignementId(ens.getId());
                    newRep.setEnseignantId(voeu.getEnseignantId());
                    newRep.setType(voeu.getType());
                    repartitionService.createRepartition(newRep);
                }
            }
        } catch (Exception e) {
            System.err.println("Erreur de synchro Répartition: " + e.getMessage());
            e.printStackTrace();
        }

        // 3. Refuser les conflits (autres vœux SOUMIS sur le même créneau)
        List<Voeu> conflits = voeuRepository.findConflits(voeu.getEcId(), voeu.getType());
        for (Voeu conflit : conflits) {
            if (!conflit.getId().equals(voeu.getId())) {
                conflit.setStatut(StatutChoix.REFUSE);
                // Notification (Logique existante)...
                notificationService.createNotification(getUtilisateurId(conflit.getEnseignantId()),
                        "Votre choix pour " + conflit.getType() + " de l'EC #" + conflit.getEcId()
                                + " a été REFUSÉ car un autre enseignant a été retenu.",
                        "DECISION_PRISE");
                voeuRepository.save(conflit);
            }
        }
    }

    public Voeu validerVoeu(Long id) {
        Voeu voeu = voeuRepository.findById(id).orElseThrow();
        voeu.setStatut(StatutChoix.VALIDE);
        Voeu saved = voeuRepository.save(voeu);

        // Notification Enseignant Accepté
        notificationService.createNotification(getUtilisateurId(voeu.getEnseignantId()),
                "Votre choix pour " + voeu.getType() + " de l'EC #" + voeu.getEcId()
                        + " a été VALIDÉ par l'administration.",
                "DECISION_PRISE");

        finaliserValidation(saved);

        return saved;
    }

    public Voeu refuserVoeu(Long id) {
        Voeu voeu = voeuRepository.findById(id).orElseThrow();
        voeu.setStatut(StatutChoix.REFUSE);
        Voeu saved = voeuRepository.save(voeu);

        // Notification Enseignant Refusé
        notificationService.createNotification(getUtilisateurId(voeu.getEnseignantId()),
                "Votre choix pour " + voeu.getType() + " de l'EC #" + voeu.getEcId()
                        + " a été REFUSÉ par l'administration.",
                "DECISION_PRISE");

        return saved;
    }

    public List<Voeu> getAllVoeux() {
        return voeuRepository.findAll();
    }

    public List<Voeu> getVoeuxByEnseignant(Long enseignantId) {
        return voeuRepository.findByEnseignantId(enseignantId);
    }

    public void deleteVoeu(Long id) {
        voeuRepository.deleteById(id);
    }
}
