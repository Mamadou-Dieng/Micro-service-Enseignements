package com.uasz.parametres.repository;

import com.uasz.parametres.model.Groupe;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;

@Repository
public interface GroupeRepository extends JpaRepository<Groupe, Long> {
    @Query("SELECT g FROM Groupe g WHERE g.classe.id = :classeId")
    List<Groupe> findByClasseId(@Param("classeId") Long classeId);
}
