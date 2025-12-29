package com.uasz.planification.repository;

import com.uasz.planification.model.Creneau;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface CreneauRepository extends JpaRepository<Creneau, Long> {
    List<Creneau> findByClasseId(Long classeId);

    List<Creneau> findByEnseignantId(Long enseignantId);

    List<Creneau> findByGroupeId(Long groupeId);

    List<Creneau> findBySemestreId(Long semestreId);

    List<Creneau> findByClasseIdAndSemestreId(Long classeId, Long semestreId);
}
