package com.uasz.parametres.repository;

import com.uasz.parametres.model.Ec;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.Query;
import java.util.Optional;
import java.util.List;

@Repository
public interface EcRepository extends JpaRepository<Ec, Long> {
        Optional<Ec> findByCodeIgnoreCase(String code);

        Optional<Ec> findByLibelleIgnoreCase(String libelle);

        @Query("SELECT e FROM Ec e WHERE e.code LIKE 'EC%' ORDER BY CAST(SUBSTRING(e.code, 3) AS int) DESC")
        List<Ec> findLatestEcCode(Pageable pageable);

        @Query("SELECT e FROM Ec e " +
                        "LEFT JOIN e.ue u " +
                        "LEFT JOIN u.semestre s " +
                        "WHERE " +
                        "(:semesterId IS NULL OR s.id = :semesterId) AND " +
                        "(:q IS NULL OR :q = '' OR LOWER(e.libelle) LIKE LOWER(CONCAT('%', :q, '%')) OR LOWER(e.code) LIKE LOWER(CONCAT('%', :q, '%')))")
        List<Ec> findByCriteria(
                        @org.springframework.data.repository.query.Param("q") String q,
                        @org.springframework.data.repository.query.Param("semesterId") Long semesterId);

        boolean existsByLibelleIgnoreCase(String libelle);
}
