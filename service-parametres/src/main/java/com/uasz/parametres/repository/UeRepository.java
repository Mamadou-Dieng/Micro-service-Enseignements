package com.uasz.parametres.repository;

import com.uasz.parametres.model.Ue;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.Optional;

import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.Query;
import java.util.List;

@Repository
public interface UeRepository extends JpaRepository<Ue, Long> {
    Optional<Ue> findByCodeIgnoreCase(String code);

    Optional<Ue> findByLibelleIgnoreCase(String libelle);

    @Query("SELECT u FROM Ue u WHERE u.code LIKE 'UE%' ORDER BY CAST(SUBSTRING(u.code, 3) AS int) DESC")
    List<Ue> findLatestUeCode(Pageable pageable);

    List<Ue> findByMaquetteId(Long maquetteId);
}
