package com.uasz.gestionpedagogique.service;

import com.uasz.gestionpedagogique.model.Repartition;
import com.uasz.gestionpedagogique.repository.RepartitionRepository;
import org.springframework.stereotype.Service;
import lombok.RequiredArgsConstructor;
import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class RepartitionService {

    private final RepartitionRepository repartitionRepository;
    private final NotificationService notificationService;
    private final com.uasz.gestionpedagogique.client.EnseignantClient enseignantClient;

    private Long getUtilisateurId(Long enseignantId) {
        try {
            com.uasz.gestionpedagogique.dto.EnseignantDTO dto = enseignantClient.getEnseignantById(enseignantId);
            return dto != null ? dto.getUtilisateurId() : enseignantId;
        } catch (Exception e) {
            return enseignantId; // Fallback
        }
    }

    public Repartition createRepartition(Repartition repartition) {
        Repartition saved = repartitionRepository.save(repartition);
        // Notifier l'enseignant affecté (sauf si c'est l'admin lui-même)
        if (saved.getEnseignantId() != null && !saved.getEnseignantId().equals(1L)) {
            notificationService.createNotification(getUtilisateurId(saved.getEnseignantId()),
                    "Vous avez été affecté au cours (Enseignement #" + saved.getEnseignementId() + ") pour le type "
                            + saved.getType()
                            + ".",
                    "AFFECTATION_MANUELLE");
        }
        return saved;
    }

    public List<Repartition> getAllRepartitions() {
        return repartitionRepository.findAll();
    }

    public List<Repartition> getByEnseignant(Long enseignantId) {
        return repartitionRepository.findByEnseignantId(enseignantId);
    }

    public Optional<Repartition> getRepartitionById(Long id) {
        return repartitionRepository.findById(id);
    }

    public Repartition updateRepartition(Long id, Repartition data) {
        return repartitionRepository.findById(id).map(existing -> {
            Long oldEnseignantId = existing.getEnseignantId();
            existing.setEnseignantId(data.getEnseignantId());
            existing.setEnseignementId(data.getEnseignementId());
            existing.setType(data.getType());
            Repartition saved = repartitionRepository.save(existing);

            // Notifier le nouvel enseignant (sauf si c'est l'admin 1)
            if (saved.getEnseignantId() != null && !saved.getEnseignantId().equals(1L)) {
                notificationService.createNotification(getUtilisateurId(saved.getEnseignantId()),
                        "Vous avez été affecté au cours (Enseignement #" + saved.getEnseignementId() + ") pour le type "
                                + saved.getType()
                                + ".",
                        "AFFECTATION_MANUELLE");
            }
            // Notifier l'ancien si différent et pas l'admin
            if (oldEnseignantId != null && !oldEnseignantId.equals(saved.getEnseignantId())
                    && !oldEnseignantId.equals(1L)) {
                notificationService.createNotification(getUtilisateurId(oldEnseignantId),
                        "Vous avez été retiré du cours (Enseignement #" + saved.getEnseignementId() + ") pour le type "
                                + saved.getType()
                                + ".",
                        "DESAFFECTATION");
            }

            return saved;
        }).orElseThrow(() -> new RuntimeException("Répartition non trouvée avec l'ID : " + id));
    }

    public void deleteRepartition(Long id) {
        repartitionRepository.deleteById(id);
    }
}
