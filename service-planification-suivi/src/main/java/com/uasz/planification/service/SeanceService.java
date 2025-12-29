package com.uasz.planification.service;

import com.uasz.planification.model.Seance;
import com.uasz.planification.repository.SeanceRepository;
import com.uasz.planification.exception.SchedulingConflictException;
import org.springframework.stereotype.Service;
import lombok.RequiredArgsConstructor;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class SeanceService {

    private final SeanceRepository seanceRepository;
    private final com.uasz.planification.client.EnseignantClient enseignantClient;

    public Seance saveSeance(Seance seance) {
        boolean isNew = (seance.getId() == null);
        validateSeance(seance);

        // Calcul de la durée si pas encore fait (le PrePersist le fera en DB mais on en
        // a besoin maintenant)
        if (seance.getHeureDebut() != null && seance.getHeureFin() != null && seance.getDureeEffective() == null) {
            seance.calculerDuree();
        }

        Seance saved = seanceRepository.save(seance);

        // Si c'est une nouvelle séance et qu'il y a un enseignant, on incrémente ses
        // heures (si vacataire)
        if (isNew && saved.getEnseignantId() != null && saved.getDureeEffective() != null) {
            try {
                Double heures = saved.getDureeEffective() / 60.0;
                enseignantClient.ajouterHeuresVacataire(saved.getEnseignantId(), heures);
            } catch (Exception e) {
                // On log l'erreur mais on ne bloque pas la création de la séance
                System.err.println("Erreur lors de l'incrémentation des heures du vacataire: " + e.getMessage());
            }
        }

        return saved;
    }

    private void validateSeance(Seance seance) {
        if (seance.getHeureDebut() != null && seance.getHeureFin() != null) {
            if (!seance.getHeureFin().isAfter(seance.getHeureDebut())) {
                throw new IllegalArgumentException("L'heure de fin doit être après l'heure de début.");
            }
        }

        Long excludeId = (seance.getId() != null) ? seance.getId() : -1L;

        // Conflit Hebdomadaire (Même date)
        if (seance.getDate() != null) {
            List<Seance> conflitsHebdo = seanceRepository.findOverlappingSeances(
                    seance.getDate(),
                    seance.getHeureDebut(),
                    seance.getHeureFin(),
                    seance.getSalleId(),
                    seance.getEnseignantId(),
                    seance.getGroupeId(),
                    seance.getClasseId(),
                    excludeId);
            if (!conflitsHebdo.isEmpty()) {
                throw new SchedulingConflictException("Conflit avec une séance hebdomadaire existante.");
            }

            // Vérifier aussi contre le planning FIXE pour ce jour
            int dayOfWeek = seance.getDate().getDayOfWeek().getValue();
            List<Seance> conflitsFixe = seanceRepository.findOverlappingFixedSeances(
                    dayOfWeek,
                    seance.getHeureDebut(),
                    seance.getHeureFin(),
                    seance.getSalleId(),
                    seance.getEnseignantId(),
                    seance.getGroupeId(),
                    seance.getClasseId(),
                    excludeId);
            if (!conflitsFixe.isEmpty()) {
                throw new SchedulingConflictException("Conflit avec le planning fixe établi pour ce jour.");
            }
        }
        // Conflit Fixe (Même jour de semaine)
        else if (seance.getJourSemaine() != null) {
            List<Seance> conflitsFixe = seanceRepository.findOverlappingFixedSeances(
                    seance.getJourSemaine(),
                    seance.getHeureDebut(),
                    seance.getHeureFin(),
                    seance.getSalleId(),
                    seance.getEnseignantId(),
                    seance.getGroupeId(),
                    seance.getClasseId(),
                    excludeId);
            if (!conflitsFixe.isEmpty()) {
                throw new SchedulingConflictException("Conflit avec une séance du planning fixe existante.");
            }

            // Note: On pourrait aussi vérifier contre toutes les séances hebdomadaires
            // futures
            // pour ce jour de la semaine, mais c'est lourd. Généralement le fixe prime.
        }
    }

    public List<Seance> getAllSeances() {
        return seanceRepository.findAll();
    }

    public Optional<Seance> getSeanceById(Long id) {
        return seanceRepository.findById(id);
    }

    public List<Seance> getSeancesByEnseignant(Long enseignantId) {
        return seanceRepository.findByEnseignantId(enseignantId);
    }

    public void deleteSeance(Long id) {
        seanceRepository.deleteById(id);
    }

    public long countBySalleId(Long salleId) {
        return seanceRepository.countBySalleId(salleId);
    }

    @org.springframework.transaction.annotation.Transactional
    public void deleteSeancesByGroupe(Long groupeId) {
        seanceRepository.deleteByGroupeId(groupeId);
    }
}
