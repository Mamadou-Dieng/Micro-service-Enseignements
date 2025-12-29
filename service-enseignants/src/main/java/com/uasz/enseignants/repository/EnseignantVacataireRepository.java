package com.uasz.enseignants.repository;

import com.uasz.enseignants.model.EnseignantVacataire;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface EnseignantVacataireRepository extends JpaRepository<EnseignantVacataire, Long> {

    List<EnseignantVacataire> findByTauxHoraireGreaterThan(Double tauxHoraire);

    List<EnseignantVacataire> findByHeuresMaxLessThan(Integer heuresMax);
}
