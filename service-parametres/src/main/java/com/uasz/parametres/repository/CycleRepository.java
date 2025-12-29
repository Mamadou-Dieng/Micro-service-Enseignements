package com.uasz.parametres.repository;

import com.uasz.parametres.model.Cycle;
import com.uasz.parametres.enums.Cycles;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.Optional;

@Repository
public interface CycleRepository extends JpaRepository<Cycle, Long> {
    Optional<Cycle> findByType(Cycles type);

    boolean existsByType(Cycles type);
}
