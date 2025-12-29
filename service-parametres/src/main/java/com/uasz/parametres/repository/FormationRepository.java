package com.uasz.parametres.repository;

import com.uasz.parametres.model.Formation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import org.springframework.data.jpa.repository.Query;
import java.util.Optional;
import java.util.List;

@Repository
public interface FormationRepository extends JpaRepository<Formation, Long> {
    Optional<Formation> findByCodeIgnoreCase(String code);

    @Query("SELECT f FROM Formation f WHERE f.code LIKE 'F%' ORDER BY f.code DESC")
    List<Formation> findLastFormationCode();
}
