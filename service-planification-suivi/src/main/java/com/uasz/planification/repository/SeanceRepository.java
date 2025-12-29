package com.uasz.planification.repository;

import com.uasz.planification.model.Seance;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

@Repository
public interface SeanceRepository extends JpaRepository<Seance, Long> {

        // --- Recherche Avancée (pour affichage planning) ---

        @Query("SELECT s FROM Seance s WHERE " +
                        "(s.date BETWEEN :debut AND :fin) AND " +
                        "(:salleId IS NULL OR s.salleId = :salleId) AND " +
                        "(:groupeId IS NULL OR s.groupeId = :groupeId) AND " +
                        "(:classeId IS NULL OR s.classeId = :classeId) AND " +
                        // Note: La recherche par enseignant nécessite de joindre avec Repartition ou
                        // d'avoir l'enseignantId.
                        // Ici on utilise repartitionId, il faudra donc que le service récupère les ID
                        // de repartition de l'enseignant.
                        // OU BIEN, si on avait ajouté enseignantId dans Seance. Supposons qu'on filtre
                        // par les attributs directs pour l'instant.
                        "(:repartitionId IS NULL OR s.repartitionId = :repartitionId)")
        List<Seance> rechercherSeances(
                        @Param("debut") LocalDate debut,
                        @Param("fin") LocalDate fin,
                        @Param("salleId") Long salleId,
                        @Param("groupeId") Long groupeId,
                        @Param("classeId") Long classeId,
                        @Param("repartitionId") Long repartitionId);

        // --- Détection de Conflits ---

        @Query("SELECT s FROM Seance s WHERE " +
                        "s.date = :date AND " +
                        "s.id <> :excludeId AND " +
                        // Chevauchement : (Debut1 < Fin2) ET (Debut2 < Fin1)
                        "(s.heureDebut < :fin AND s.heureFin > :debut) AND " +
                        "(" +
                        "  (:salleId IS NOT NULL AND s.salleId = :salleId) OR " +
                        "  (:enseignantId IS NOT NULL AND s.enseignantId = :enseignantId) OR " +
                        "  (:groupeId IS NOT NULL AND s.groupeId = :groupeId) OR " +
                        "  (:classeId IS NOT NULL AND s.classeId = :classeId)" +
                        ")")
        List<Seance> findOverlappingSeances(
                        @Param("date") LocalDate date,
                        @Param("debut") LocalTime debut,
                        @Param("fin") LocalTime fin,
                        @Param("salleId") Long salleId,
                        @Param("enseignantId") Long enseignantId,
                        @Param("groupeId") Long groupeId,
                        @Param("classeId") Long classeId,
                        @Param("excludeId") Long excludeId);

        @Query("SELECT s FROM Seance s WHERE " +
                        "s.jourSemaine = :jourSemaine AND " +
                        "s.id <> :excludeId AND " +
                        "(s.heureDebut < :fin AND s.heureFin > :debut) AND " +
                        "(" +
                        "  (:salleId IS NOT NULL AND s.salleId = :salleId) OR " +
                        "  (:enseignantId IS NOT NULL AND s.enseignantId = :enseignantId) OR " +
                        "  (:groupeId IS NOT NULL AND s.groupeId = :groupeId) OR " +
                        "  (:classeId IS NOT NULL AND s.classeId = :classeId)" +
                        ")")
        List<Seance> findOverlappingFixedSeances(
                        @Param("jourSemaine") Integer jourSemaine,
                        @Param("debut") LocalTime debut,
                        @Param("fin") LocalTime fin,
                        @Param("salleId") Long salleId,
                        @Param("enseignantId") Long enseignantId,
                        @Param("groupeId") Long groupeId,
                        @Param("classeId") Long classeId,
                        @Param("excludeId") Long excludeId);

        // Autres méthodes utiles
        long countByDate(LocalDate date);

        long countByDateBetween(LocalDate debut, LocalDate fin);

        // Pour l'emploi du temps
        List<Seance> findByEmploiId(Long emploiId);

        List<Seance> findByClasseIdAndTypeSeance(Long classeId, com.uasz.planification.enums.TypeSeance typeSeance);

        // Nouvelle méthode utilisant le champ dénormalisé
        List<Seance> findByEnseignantId(Long enseignantId);

        // Support pour les groupes
        List<Seance> findByGroupeId(Long groupeId);

        List<Seance> findByGroupeIdAndSemestreId(Long groupeId, Long semestreId);

        List<Seance> findByClasseIdAndGroupeIdIsNullAndSemestreId(Long classeId, Long semestreId);

        @Query("SELECT s FROM Seance s WHERE (:semestreId IS NULL OR s.semestreId = :semestreId) " +
                        "AND (s.classeId = :classeId OR s.classeId IS NULL) AND " +
                        "(:groupeId IS NULL OR s.groupeId = :groupeId OR s.groupeId IS NULL)")
        List<Seance> findBySemestreAndGroupeOrClasse(
                        @Param("semestreId") Long semestreId,
                        @Param("groupeId") Long groupeId,
                        @Param("classeId") Long classeId);

        List<Seance> findByJourSemaine(Integer jourSemaine);

        long countByEnseignantId(Long enseignantId);

        long countBySalleId(Long salleId);

        void deleteByGroupeId(Long groupeId);

        List<Seance> findByClasseIdAndGroupeIdIsNull(Long classeId);

        List<Seance> findByEnseignementIdInAndTypeSeance(List<Long> enseignementIds,
                        com.uasz.planification.enums.TypeSeance typeSeance);

        List<Seance> findByClasseId(Long classeId);

        List<Seance> findByClasseIdAndSemestreId(Long classeId, Long semestreId);
}
