package com.uasz.planification.repository;

import com.uasz.planification.model.Emploi;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.uasz.planification.enums.TypeEmploi;
import java.util.Optional;
import java.util.List;

@Repository
public interface EmploiRepository extends JpaRepository<Emploi, Long> {
    Optional<Emploi> findByGroupeId(Long groupeId);

    Optional<Emploi> findByEnseignantId(Long enseignantId);

    Optional<Emploi> findByGroupeIdAndTypePlanningAndSemestreId(Long groupeId,
            com.uasz.planification.enums.TypePlanning typePlanning, Long semestreId);

    Optional<Emploi> findByEnseignantIdAndTypePlanningAndSemestreId(Long enseignantId,
            com.uasz.planification.enums.TypePlanning typePlanning, Long semestreId);

    List<Emploi> findByTypeEmploi(TypeEmploi typeEmploi);
}
