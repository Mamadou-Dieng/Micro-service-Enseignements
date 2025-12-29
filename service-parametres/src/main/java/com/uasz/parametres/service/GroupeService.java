package com.uasz.parametres.service;

import com.uasz.parametres.model.Groupe;
import com.uasz.parametres.repository.GroupeRepository;
import org.springframework.stereotype.Service;
import lombok.RequiredArgsConstructor;
import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class GroupeService {

    private final GroupeRepository groupeRepository;

    public Groupe createGroupe(Groupe groupe) {
        return groupeRepository.save(groupe);
    }

    public List<Groupe> getAllGroupes() {
        return groupeRepository.findAll();
    }

    public Optional<Groupe> getGroupeById(Long id) {
        return groupeRepository.findById(id);
    }

    public void deleteGroupe(Long id) {
        groupeRepository.deleteById(id);
    }

    public List<Groupe> getGroupesByClasse(Long classeId) {
        return groupeRepository.findByClasseId(classeId);
    }
}
