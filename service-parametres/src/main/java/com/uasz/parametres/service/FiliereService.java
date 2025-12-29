package com.uasz.parametres.service;

import com.uasz.parametres.model.Filiere;
import com.uasz.parametres.repository.FiliereRepository;
import com.uasz.parametres.exception.DuplicateNameException;
import org.springframework.stereotype.Service;
import lombok.RequiredArgsConstructor;
import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class FiliereService {

    private final FiliereRepository filiereRepository;

    public Filiere createFiliere(Filiere filiere) {
        String libelle = filiere.getLibelle().trim();
        if (filiereRepository.findByLibelleIgnoreCase(libelle).isPresent()) {
            throw new DuplicateNameException("La filière " + libelle + " existe déjà.");
        }
        filiere.setLibelle(libelle);
        return filiereRepository.save(filiere);
    }

    public List<Filiere> getAllFilieres() {
        return filiereRepository.findAll();
    }

    public Optional<Filiere> getFiliereById(Long id) {
        return filiereRepository.findById(id);
    }

    public void deleteFiliere(Long id) {
        filiereRepository.deleteById(id);
    }
}
