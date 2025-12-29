package com.uasz.parametres.repository;

import com.uasz.parametres.model.Classe;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface ClasseRepository extends JpaRepository<Classe, Long> {
        Optional<Classe> findByNomIgnoreCase(String nom);

        @org.springframework.data.jpa.repository.Query("SELECT c FROM Classe c WHERE " +
                        "(:formationId IS NULL OR c.formation.id = :formationId) AND " +
                        "(:niveauId IS NULL OR c.formation.niveau.id = :niveauId) AND " +
                        "(:semestreId IS NULL OR EXISTS (SELECT s FROM c.semestres s WHERE s.id = :semestreId)) AND " +
                        "(:q IS NULL OR :q = '' OR LOWER(c.nom) LIKE LOWER(CONCAT('%', :q, '%')))")
        java.util.List<Classe> findByCriteria(
                        @org.springframework.data.repository.query.Param("q") String q,
                        @org.springframework.data.repository.query.Param("formationId") Long formationId,
                        @org.springframework.data.repository.query.Param("niveauId") Long niveauId,
                        @org.springframework.data.repository.query.Param("semestreId") Long semestreId);

        boolean existsByNomIgnoreCase(String nom);
}
