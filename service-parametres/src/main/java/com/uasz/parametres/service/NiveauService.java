package com.uasz.parametres.service;

import com.uasz.parametres.model.Niveau;
import com.uasz.parametres.repository.NiveauRepository;
import com.uasz.parametres.exception.DuplicateNameException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import lombok.RequiredArgsConstructor;
import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class NiveauService {

    private final NiveauRepository niveauRepository;
    private final SemestreService semestreService;

    @Transactional
    public Niveau createNiveau(Niveau niveau) {
        checkUniqueness(niveau);
        Niveau saved = niveauRepository.save(niveau);

        // Création automatique des semestres
        int debutSemestre = (saved.getNumero() - 1) * 2 + 1;
        for (int i = 0; i < 2; i++) {
            com.uasz.parametres.model.Semestre semestre = new com.uasz.parametres.model.Semestre();
            int num = debutSemestre + i;
            semestre.setNumero(num);
            semestre.setNom("S" + num);
            semestre.setLibelle("Semestre " + num);
            semestre.setNiveau(saved);
            semestreService.createSemestre(semestre);
        }

        return saved;
    }

    private void checkUniqueness(Niveau niveau) {
        if (niveau.getCycle() != null) {
            niveauRepository.findByCycleAndNumero(niveau.getCycle(), niveau.getNumero()).ifPresent(existing -> {
                throw new DuplicateNameException(
                        "Le niveau " + niveau.getNumero() + " existe déjà pour le cycle "
                                + niveau.getCycle().getType());
            });
        }
    }

    public List<Niveau> getAllNiveaux() {
        return niveauRepository.findAll();
    }

    public Optional<Niveau> getNiveauById(Long id) {
        return niveauRepository.findById(id);
    }

    public void deleteNiveau(Long id) {
        niveauRepository.deleteById(id);
    }
}
