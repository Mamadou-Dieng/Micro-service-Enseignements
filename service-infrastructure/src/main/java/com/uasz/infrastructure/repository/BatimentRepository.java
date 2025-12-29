package com.uasz.infrastructure.repository;

import com.uasz.infrastructure.model.Batiment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface BatimentRepository extends JpaRepository<Batiment, Long> {
    Optional<Batiment> findByNomIgnoreCase(String nom);

    Optional<Batiment> findByNomIgnoreCaseAndIdNot(String nom, Long id);

    java.util.List<Batiment> findByNomContainingIgnoreCase(String nom);
}
