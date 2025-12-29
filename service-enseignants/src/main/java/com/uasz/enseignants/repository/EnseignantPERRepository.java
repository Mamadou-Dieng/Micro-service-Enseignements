package com.uasz.enseignants.repository;

import com.uasz.enseignants.model.EnseignantPER;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.Optional;

@Repository
public interface EnseignantPERRepository extends JpaRepository<EnseignantPER, Long> {

    Optional<EnseignantPER> findByNumeroRecrutement(String numeroRecrutement);

    boolean existsByNumeroRecrutement(String numeroRecrutement);

    @org.springframework.data.jpa.repository.Query("SELECT MAX(p.numeroRecrutement) FROM EnseignantPER p")
    String findMaxNumeroRecrutement();
}
