package com.uasz.parametres.repository;

import com.uasz.parametres.model.Niveau;
import com.uasz.parametres.model.Cycle;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.Optional;

@Repository
public interface NiveauRepository extends JpaRepository<Niveau, Long> {
    Optional<Niveau> findByCycleAndNumero(Cycle cycle, int numero);
}
