package com.uasz.enseignants.repository;

import com.uasz.enseignants.model.Enseignant;
import com.uasz.enseignants.enums.Grade;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface EnseignantRepository extends JpaRepository<Enseignant, Long> {

        Optional<Enseignant> findByMatricule(String matricule);

        Optional<Enseignant> findByEmailProfessionnel(String email);

        Optional<Enseignant> findByUtilisateurId(Long utilisateurId);

        List<Enseignant> findByEstActifTrue();

        List<Enseignant> findByEstArchiveFalse();

        List<Enseignant> findByGrade(Grade grade);

        List<Enseignant> findByNiveauId(Long niveauId);

        List<Enseignant> findByNomContainingIgnoreCaseOrPrenomContainingIgnoreCase(String nom, String prenom);

        @org.springframework.data.jpa.repository.Query("SELECT MAX(e.matricule) FROM Enseignant e WHERE e.matricule LIKE 'ENS%'")
        String findMaxMatricule();

        @org.springframework.data.jpa.repository.Query("SELECT e FROM Enseignant e WHERE " +
                        "(e.estArchive = :estArchive) AND " +
                        "(:estActif IS NULL OR e.estActif = :estActif) AND " +
                        "(:grade IS NULL OR e.grade = :grade) AND " +
                        "(:specialite IS NULL OR :specialite = '' OR LOWER(e.specialite) LIKE LOWER(CONCAT('%', :specialite, '%'))) AND "
                        +
                        "(:recherche IS NULL OR :recherche = '' OR " +
                        "LOWER(e.nom) LIKE LOWER(CONCAT('%', :recherche, '%')) OR " +
                        "LOWER(e.prenom) LIKE LOWER(CONCAT('%', :recherche, '%')) OR " +
                        "LOWER(e.matricule) LIKE LOWER(CONCAT('%', :recherche, '%')))")
        List<Enseignant> findEnseignantsByCriteria(
                        @org.springframework.data.repository.query.Param("recherche") String recherche,
                        @org.springframework.data.repository.query.Param("grade") Grade grade,
                        @org.springframework.data.repository.query.Param("specialite") String specialite,
                        @org.springframework.data.repository.query.Param("estActif") Boolean estActif,
                        @org.springframework.data.repository.query.Param("estArchive") boolean estArchive);

        boolean existsByMatricule(String matricule);

        boolean existsByEmailProfessionnelIgnoreCase(String email);

        Optional<Enseignant> findByEmailProfessionnelIgnoreCase(String email);
}
