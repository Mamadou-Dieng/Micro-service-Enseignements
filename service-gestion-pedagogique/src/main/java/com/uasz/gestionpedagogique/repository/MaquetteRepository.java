package com.uasz.gestionpedagogique.repository;

import com.uasz.gestionpedagogique.model.Maquette;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface MaquetteRepository extends JpaRepository<Maquette, Long> {
    Optional<Maquette> findByNomIgnoreCase(String nom);

    Optional<Maquette> findBySemestreIdsContaining(Long semestreId);
}
