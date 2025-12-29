package com.uasz.gestionpedagogique.repository;

import com.uasz.gestionpedagogique.model.Voeu;
import com.uasz.gestionpedagogique.enums.TypeEnseignement;
import com.uasz.gestionpedagogique.enums.StatutChoix;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface VoeuRepository extends JpaRepository<Voeu, Long> {
    boolean existsByEnseignantIdAndEcIdAndType(Long enseignantId, Long ecId, TypeEnseignement type);

    List<Voeu> findByEnseignantId(Long enseignantId);

    @Query("SELECT v FROM Voeu v WHERE v.ecId = :ecId AND v.type = :type AND v.statut = 'SOUMIS'")
    List<Voeu> findConflits(Long ecId, TypeEnseignement type);
}
