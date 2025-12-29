package com.uasz.gestionpedagogique.service;

import com.uasz.gestionpedagogique.model.Maquette;
import com.uasz.gestionpedagogique.enums.StatutMaquette;
import com.uasz.gestionpedagogique.repository.MaquetteRepository;
import com.uasz.gestionpedagogique.exception.DuplicateNameException;
import org.springframework.stereotype.Service;
import lombok.RequiredArgsConstructor;
import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class MaquetteService {

    private final MaquetteRepository maquetteRepository;

    public Maquette createMaquette(Maquette maquette) {
        String nom = maquette.getNom().trim();
        if (maquetteRepository.findByNomIgnoreCase(nom).isPresent()) {
            throw new DuplicateNameException("La maquette " + nom + " existe déjà.");
        }
        maquette.setNom(nom);
        return maquetteRepository.save(maquette);
    }

    public List<Maquette> getAllMaquettes() {
        return maquetteRepository.findAll();
    }

    public Optional<Maquette> getMaquetteById(Long id) {
        return maquetteRepository.findById(id);
    }

    public void validerMaquette(Long id) {
        Maquette maquette = maquetteRepository.findById(id).orElseThrow();
        maquette.setStatut(StatutMaquette.VALIDEE);
        maquetteRepository.save(maquette);
    }

    public void deleteMaquette(Long id) {
        maquetteRepository.deleteById(id);
    }

    @org.springframework.transaction.annotation.Transactional
    public Maquette updateMaquette(Long id, Maquette maquetteDetails) {
        Maquette maquette = maquetteRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Maquette non trouvée"));

        maquette.setNom(maquetteDetails.getNom().trim());
        maquette.setFormationId(maquetteDetails.getFormationId());

        // Mise à jour sécurisée de la collection @ElementCollection
        maquette.getSemestreIds().clear();
        if (maquetteDetails.getSemestreIds() != null) {
            maquette.getSemestreIds().addAll(maquetteDetails.getSemestreIds());
        }

        return maquetteRepository.save(maquette);
    }

    public Optional<Maquette> getMaquetteBySemestreId(Long semestreId) {
        return maquetteRepository.findBySemestreIdsContaining(semestreId);
    }
}
