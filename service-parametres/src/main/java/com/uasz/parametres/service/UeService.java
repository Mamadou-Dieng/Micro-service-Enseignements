package com.uasz.parametres.service;

import com.uasz.parametres.model.Ue;
import com.uasz.parametres.repository.UeRepository;
import com.uasz.parametres.exception.DuplicateNameException;
import com.uasz.parametres.repository.FormationRepository;
import com.uasz.parametres.repository.SemestreRepository;
import com.uasz.parametres.model.Formation;
import com.uasz.parametres.model.Semestre;
import org.springframework.stereotype.Service;
import org.springframework.data.domain.PageRequest;
import org.springframework.transaction.annotation.Transactional;
import lombok.RequiredArgsConstructor;
import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class UeService {

    private final UeRepository ueRepository;
    private final FormationRepository formationRepository;
    private final SemestreRepository semestreRepository;

    @Transactional
    public Ue createUe(Ue ue) {
        if (ue.getCode() == null || ue.getCode().isEmpty()) {
            ue.setCode(generateNextUeCode());
        }
        if (ueRepository.findByCodeIgnoreCase(ue.getCode()).isPresent()) {
            throw new DuplicateNameException("L'UE avec le code " + ue.getCode() + " existe déjà.");
        }

        // Ensure relationships are linked if IDs are provided
        if (ue.getFormation() != null && ue.getFormation().getId() != null) {
            ue.setFormation(formationRepository.findById(ue.getFormation().getId()).orElse(null));
        }
        if (ue.getSemestre() != null && ue.getSemestre().getId() != null) {
            ue.setSemestre(semestreRepository.findById(ue.getSemestre().getId()).orElse(null));
        }

        return ueRepository.save(ue);
    }

    private String generateNextUeCode() {
        List<Ue> ues = ueRepository.findLatestUeCode(PageRequest.of(0, 1));
        if (ues.isEmpty())
            return "UE001";
        String lastCode = ues.get(0).getCode();
        try {
            int lastNum = Integer.parseInt(lastCode.substring(2));
            return String.format("UE%03d", lastNum + 1);
        } catch (Exception e) {
            return "UE001";
        }
    }

    public List<Ue> getAllUes() {
        return ueRepository.findAll();
    }

    public Optional<Ue> getUeById(Long id) {
        return ueRepository.findById(id);
    }

    @Transactional
    public Ue updateUe(Long id, Ue ueDetails) {
        return ueRepository.findById(id).map(ue -> {
            ue.setLibelle(ueDetails.getLibelle());
            // Le code n'est jamais modifié après sa génération lors de la création
            ue.setDescription(ueDetails.getDescription());

            // Link relationships properly
            if (ueDetails.getSemestre() != null && ueDetails.getSemestre().getId() != null) {
                ue.setSemestre(semestreRepository.findById(ueDetails.getSemestre().getId()).orElse(null));
            } else {
                ue.setSemestre(null);
            }

            if (ueDetails.getFormation() != null && ueDetails.getFormation().getId() != null) {
                ue.setFormation(formationRepository.findById(ueDetails.getFormation().getId()).orElse(null));
            } else {
                ue.setFormation(null);
            }

            ue.setMaquetteId(ueDetails.getMaquetteId());

            return ueRepository.save(ue);
        }).orElseThrow(() -> new RuntimeException("UE non trouvée avec l'id " + id));
    }

    public void deleteUe(Long id) {
        ueRepository.deleteById(id);
    }

    public List<Ue> getUesByMaquetteId(Long maquetteId) {
        return ueRepository.findByMaquetteId(maquetteId);
    }
}
