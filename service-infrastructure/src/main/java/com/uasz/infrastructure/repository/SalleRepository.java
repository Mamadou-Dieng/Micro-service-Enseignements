package com.uasz.infrastructure.repository;

import com.uasz.infrastructure.model.Salle;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface SalleRepository extends JpaRepository<Salle, Long> {
    Optional<Salle> findByNumeroAndBatimentId(String numero, Long batimentId);

    Optional<Salle> findByNumeroAndBatimentIdAndIdNot(String numero, Long batimentId, Long id);

    Long countByBatimentId(Long batimentId);

    java.util.List<Salle> findByNumeroContainingIgnoreCase(String numero);
}
