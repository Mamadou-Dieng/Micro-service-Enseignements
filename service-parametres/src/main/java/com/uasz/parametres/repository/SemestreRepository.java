package com.uasz.parametres.repository;

import com.uasz.parametres.model.Semestre;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface SemestreRepository extends JpaRepository<Semestre, Long> {
    Optional<Semestre> findByLibelleIgnoreCase(String libelle);

    boolean existsByLibelleIgnoreCase(String libelle);

    List<Semestre> findByMaquetteId(Long maquetteId);

    List<Semestre> findByFormationId(Long formationId);

    @org.springframework.data.jpa.repository.Query("SELECT s FROM Classe c JOIN c.semestres s WHERE c.id = :classeId")
    List<Semestre> findSemestresByClasseId(@org.springframework.data.repository.query.Param("classeId") Long classeId);
}
