package com.uasz.parametres.service;

import com.uasz.parametres.model.Cycle;
import com.uasz.parametres.enums.Cycles;
import com.uasz.parametres.repository.CycleRepository;
import com.uasz.parametres.exception.DuplicateNameException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import lombok.RequiredArgsConstructor;
import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class CycleService {

    private final CycleRepository cycleRepository;
    private final NiveauService niveauService;

    @Transactional
    public Cycle createCycle(Cycle cycle) {
        if (cycleRepository.existsByType(cycle.getType())) {
            throw new DuplicateNameException("Le cycle " + cycle.getType() + " existe déjà.");
        }
        Cycle saved = cycleRepository.save(cycle);

        // Création automatique des niveaux
        int nbNiveaux = 0;
        if (cycle.getType() == Cycles.LICENCE)
            nbNiveaux = 3;
        else if (cycle.getType() == Cycles.MASTER)
            nbNiveaux = 2;
        else if (cycle.getType() == Cycles.DOCTORAT)
            nbNiveaux = 3;

        for (int i = 1; i <= nbNiveaux; i++) {
            com.uasz.parametres.model.Niveau niveau = new com.uasz.parametres.model.Niveau();
            niveau.setNumero(i);
            niveau.setCycle(saved);
            niveau.setLibelle(saved.getLibelle() + " " + i);
            niveauService.createNiveau(niveau);
        }

        return saved;
    }

    public List<Cycle> getAllCycles() {
        return cycleRepository.findAll();
    }

    public Optional<Cycle> getCycleById(Long id) {
        return cycleRepository.findById(id);
    }

    public void deleteCycle(Long id) {
        cycleRepository.deleteById(id);
    }
}
