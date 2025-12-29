package com.uasz.parametres.service;

import com.uasz.parametres.model.Semestre;
import com.uasz.parametres.repository.SemestreRepository;
import org.springframework.stereotype.Service;
import lombok.RequiredArgsConstructor;
import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class SemestreService {

    private final SemestreRepository semestreRepository;

    public Semestre createSemestre(Semestre semestre) {
        return semestreRepository.save(semestre);
    }

    public List<Semestre> getAllSemestres() {
        return semestreRepository.findAll();
    }

    public Optional<Semestre> getSemestreById(Long id) {
        return semestreRepository.findById(id);
    }

    public void deleteSemestre(Long id) {
        semestreRepository.deleteById(id);
    }

    public Semestre updateSemestre(Long id, Semestre semestreDetails) {
        Semestre semestre = semestreRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Semestre non trouvé"));
        semestre.setNom(semestreDetails.getNom());
        semestre.setLibelle(semestreDetails.getLibelle());
        semestre.setNumero(semestreDetails.getNumero());
        semestre.setNiveau(semestreDetails.getNiveau());
        semestre.setFormation(semestreDetails.getFormation());
        semestre.setMaquetteId(semestreDetails.getMaquetteId());
        return semestreRepository.save(semestre);
    }

    public List<Semestre> getSemestresByFormationId(Long formationId) {
        return semestreRepository.findByFormationId(formationId);
    }

    public Semestre associerMaquette(Long semestreId, Long maquetteId) {
        Semestre semestre = semestreRepository.findById(semestreId)
                .orElseThrow(() -> new RuntimeException("Semestre non trouvé"));
        semestre.setMaquetteId(maquetteId);
        return semestreRepository.save(semestre);
    }

    public Semestre dissocierMaquette(Long semestreId) {
        Semestre semestre = semestreRepository.findById(semestreId)
                .orElseThrow(() -> new RuntimeException("Semestre non trouvé"));
        semestre.setMaquetteId(null);
        return semestreRepository.save(semestre);
    }

    public List<Semestre> getSemestresByMaquetteId(Long maquetteId) {
        return semestreRepository.findByMaquetteId(maquetteId);
    }

    public List<Semestre> getSemestresByClasse(Long classeId) {
        return semestreRepository.findSemestresByClasseId(classeId);
    }
}
