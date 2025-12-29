package com.uasz.planification.service;

import com.uasz.planification.model.Creneau;
import com.uasz.planification.model.Seance;
import com.uasz.planification.repository.CreneauRepository;
import com.uasz.planification.repository.SeanceRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
public class EmploiFixeService {

    private final CreneauRepository creneauRepository;
    private final SeanceRepository seanceRepository;

    // --- CRUD ---

    public Creneau ajouterCreneau(Creneau creneau) {
        // TODO: Vérifier les conflits (Salle occupée le même jour/heure)
        return creneauRepository.save(creneau);
    }

    public List<Creneau> getEmploiFixeClasse(Long classeId, Long semestreId) {
        if (semestreId != null) {
            return creneauRepository.findByClasseIdAndSemestreId(classeId, semestreId);
        }
        return creneauRepository.findByClasseId(classeId);
    }

    public List<Creneau> getEmploiFixeEnseignant(Long enseignantId) {
        return creneauRepository.findByEnseignantId(enseignantId);
    }

    public void supprimerCreneau(Long id) {
        creneauRepository.deleteById(id);
    }

    // --- GENERATION (Fixe -> Calendrier Réel) ---

    @Transactional
    public List<Seance> genererEmploiDuTemps(Long classeId, Long semestreId, LocalDate debutSemestre,
            LocalDate finSemestre) {
        List<Creneau> creneaux = creneauRepository.findByClasseIdAndSemestreId(classeId, semestreId);
        List<Seance> seancesGenerees = new ArrayList<>();

        // Pour chaque créneau, on génère les séances pour toutes les semaines
        for (Creneau c : creneaux) {
            LocalDate dateCourante = debutSemestre;

            // Avancer à la première occurrence du jour de la semaine
            while (dateCourante.getDayOfWeek() != c.getJour()) {
                dateCourante = dateCourante.plusDays(1);
                if (dateCourante.isAfter(finSemestre))
                    break;
            }

            // Générer tant qu'on est dans le semestre
            while (!dateCourante.isAfter(finSemestre)) {
                Seance s = new Seance();
                s.setDate(dateCourante);
                s.setHeureDebut(c.getHeureDebut());
                s.setHeureFin(c.getHeureFin());
                s.setTypeSeance(c.getTypeSeance());
                s.setSalleId(c.getSalleId());
                s.setClasseId(c.getClasseId());
                s.setGroupeId(c.getGroupeId());
                s.setEnseignantId(c.getEnseignantId());
                s.setRepartitionId(c.getRepartitionId());
                s.setPresence(false); // Par défaut
                s.calculerDuree();

                seancesGenerees.add(seanceRepository.save(s));

                // Semaine suivante
                dateCourante = dateCourante.plusWeeks(1);
            }
        }
        return seancesGenerees;
    }
}
