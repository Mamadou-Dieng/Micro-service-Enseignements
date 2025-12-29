package com.uasz.gestionpedagogique.repository;

import com.uasz.gestionpedagogique.model.Repartition;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface RepartitionRepository extends JpaRepository<Repartition, Long> {
    List<Repartition> findByEnseignantId(Long enseignantId);

    List<Repartition> findByEnseignementId(Long enseignementId);

    List<Repartition> findByEnseignementIdAndType(Long enseignementId,
            com.uasz.gestionpedagogique.enums.TypeEnseignement type);
}
