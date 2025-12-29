package com.uasz.planification.service;

import com.uasz.planification.model.Emploi;
import com.uasz.planification.model.Seance;
import com.uasz.planification.repository.EmploiRepository;
import com.uasz.planification.repository.SeanceRepository;
import com.uasz.planification.enums.TypeEmploi;
import com.uasz.planification.enums.TypePlanning;
import com.uasz.planification.enums.TypeSeance;
import org.springframework.stereotype.Service;
import lombok.RequiredArgsConstructor;
import java.util.List;
import java.util.Optional;
import java.util.ArrayList;
import java.util.Comparator;
import java.time.LocalDate;

@Service
@RequiredArgsConstructor
public class EmploiService {

    private final EmploiRepository repository;
    private final SeanceRepository seanceRepository;

    public Emploi createEmploiGroupe(Long groupeId, String nom, TypePlanning typePlanning, Long semestreId) {
        TypePlanning type = typePlanning != null ? typePlanning : TypePlanning.HEBDOMADAIRE;
        Optional<Emploi> existant = repository.findByGroupeIdAndTypePlanningAndSemestreId(groupeId, type, semestreId);
        if (existant.isPresent())
            return existant.get();

        Emploi emploi = new Emploi();
        emploi.setNom(nom);
        emploi.setGroupeId(groupeId);
        emploi.setSemestreId(semestreId);
        emploi.setTypeEmploi(TypeEmploi.GROUPE);
        emploi.setTypePlanning(type);

        if (emploi.getDateDebut() == null) {
            emploi.setDateDebut(LocalDate.now());
        }
        if (emploi.getDateFin() == null) {
            emploi.setDateFin(emploi.getDateDebut().plusMonths(3));
        }
        return repository.save(emploi);
    }

    public Emploi createEmploiEnseignant(Long enseignantId, String nom, TypePlanning typePlanning, Long semestreId) {
        TypePlanning type = typePlanning != null ? typePlanning : TypePlanning.HEBDOMADAIRE;
        Optional<Emploi> existant = repository.findByEnseignantIdAndTypePlanningAndSemestreId(enseignantId, type,
                semestreId);
        if (existant.isPresent())
            return existant.get();

        Emploi emploi = new Emploi();
        emploi.setNom(nom);
        emploi.setEnseignantId(enseignantId);
        emploi.setSemestreId(semestreId);
        emploi.setTypeEmploi(TypeEmploi.ENSEIGNANT);
        emploi.setTypePlanning(type);

        if (emploi.getDateDebut() == null) {
            emploi.setDateDebut(LocalDate.now());
        }
        if (emploi.getDateFin() == null) {
            emploi.setDateFin(emploi.getDateDebut().plusMonths(3));
        }
        return repository.save(emploi);
    }

    public List<Seance> getSeancesForGroupe(Long groupeId, Long classeId, Long semestreId, TypePlanning typePlanning) {
        if (classeId == null && groupeId == null)
            return new ArrayList<>();

        List<Seance> seances = seanceRepository.findBySemestreAndGroupeOrClasse(semestreId, groupeId, classeId);
        seances.sort(Comparator.comparing(Seance::getHeureDebut, Comparator.nullsLast(Comparator.naturalOrder())));
        return seances;
    }

    public List<Seance> getSeancesForClasse(Long classeId, Long semestreId, TypePlanning typePlanning) {
        return getSeancesForGroupe(null, classeId, semestreId, typePlanning);
    }

    public List<Emploi> getAllEmplois() {
        return repository.findAll();
    }

    public Optional<Emploi> getEmploiById(Long id) {
        return repository.findById(id);
    }

    public Emploi updateEmploi(Long id, Emploi details) {
        return repository.findById(id).map(emploi -> {
            emploi.setNom(details.getNom());
            emploi.setDateDebut(details.getDateDebut());
            emploi.setDateFin(details.getDateFin());
            return repository.save(emploi);
        }).orElseThrow(() -> new RuntimeException("Emploi non trouvé"));
    }

    public void deleteEmploi(Long id) {
        repository.deleteById(id);
    }
}
