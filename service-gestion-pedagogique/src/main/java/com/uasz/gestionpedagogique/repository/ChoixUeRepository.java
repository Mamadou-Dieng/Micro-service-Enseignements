package com.uasz.gestionpedagogique.repository;

import com.uasz.gestionpedagogique.model.ChoixUe;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ChoixUeRepository extends JpaRepository<ChoixUe, Long> {
    List<ChoixUe> findByEtudiantId(Long etudiantId);

    List<ChoixUe> findByUeId(Long ueId);
}
