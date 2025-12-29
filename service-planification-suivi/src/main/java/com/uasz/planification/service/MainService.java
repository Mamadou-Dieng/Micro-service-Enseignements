package com.uasz.planification.service;

import com.uasz.planification.model.Emploi;
import com.uasz.planification.model.Seance;
import com.uasz.planification.model.Deroulement;
import com.uasz.planification.model.Enseignement;
import com.uasz.planification.repository.EmploiRepository;
import com.uasz.planification.repository.SeanceRepository;
import com.uasz.planification.repository.DeroulementRepository;
import com.uasz.planification.repository.EnseignementRepository;
import org.springframework.stereotype.Service;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
@Slf4j
public class MainService {

    private final EmploiRepository emploiRepository;
    private final SeanceRepository seanceRepository;
    private final DeroulementRepository deroulementRepository;
    private final EnseignementRepository enseignementRepository;

    public List<Enseignement> getAllEnseignements() {
        return enseignementRepository.findAll();
    }

    public Enseignement createEnseignement(Enseignement enseignement) {
        log.info("🔨 [MainService] Creating Enseignement: ClasseId={}, EcId={}, GroupeId={}",
                enseignement.getClasseId(), enseignement.getEcId(), enseignement.getGroupeId());
        try {
            Enseignement saved = enseignementRepository.save(enseignement);
            log.info("✅ [MainService] Successfully created Enseignement with ID: {}", saved.getId());
            return saved;
        } catch (Exception e) {
            log.error("❌ [MainService] Error creating Enseignement: {}", e.getMessage(), e);
            throw e;
        }
    }

    public Enseignement updateEnseignement(Long id, Enseignement enseignement) {
        log.info("📝 [MainService] Updating Enseignement ID: {}", id);
        return enseignementRepository.findById(id).map(existing -> {
            existing.setClasseId(enseignement.getClasseId());
            existing.setEcId(enseignement.getEcId());
            existing.setGroupeId(enseignement.getGroupeId());
            existing.setProgression(enseignement.getProgression());
            return enseignementRepository.save(existing);
        }).orElseThrow(() -> new RuntimeException("Enseignement non trouvé avec l'id : " + id));
    }

    public void deleteEnseignement(Long id) {
        log.info("🗑️ [MainService] Deleting Enseignement ID: {}", id);
        enseignementRepository.deleteById(id);
    }

    @org.springframework.transaction.annotation.Transactional
    public void updateTeacherForEcAndType(Long ecId, String type, Long enseignantId) {
        log.info("🤖 [MainService] Auto-updating teacher for EC {} and Type {}: New Teacher={}", ecId, type,
                enseignantId);
        List<Enseignement> ensList = enseignementRepository.findByEcId(ecId);
        if (ensList.isEmpty())
            return;

        List<Long> ids = ensList.stream().map(Enseignement::getId).collect(java.util.stream.Collectors.toList());
        com.uasz.planification.enums.TypeSeance ts = com.uasz.planification.enums.TypeSeance.valueOf(type);

        List<Seance> seances = seanceRepository.findByEnseignementIdInAndTypeSeance(ids, ts);
        for (Seance s : seances) {
            s.setEnseignantId(enseignantId);
        }
        seanceRepository.saveAll(seances);
        log.info("✅ Updated {} seances.", seances.size());
    }

    public List<Enseignement> getEnseignementsForRepartition(Long ecId, String type) {
        List<Enseignement> allEns = enseignementRepository.findByEcId(ecId);
        if (type.equals("CM")) {
            // Pour CM, uniquement les enseignements sans groupe (Cours Magistral global)
            return allEns.stream().filter(e -> e.getGroupeId() == null).collect(java.util.stream.Collectors.toList());
        } else {
            // Pour TD/TP
            // On groupe par classe
            java.util.Map<Long, List<Enseignement>> byClasse = allEns.stream()
                    .filter(e -> e.getClasseId() != null)
                    .collect(java.util.stream.Collectors.groupingBy(Enseignement::getClasseId));

            List<Enseignement> result = new java.util.ArrayList<>();

            for (List<Enseignement> classEns : byClasse.values()) {
                List<Enseignement> groupEns = classEns.stream().filter(e -> e.getGroupeId() != null)
                        .collect(java.util.stream.Collectors.toList());
                if (!groupEns.isEmpty()) {
                    // Si des groupes existent, le TD/TP se fait en groupe
                    result.addAll(groupEns);
                } else {
                    // Sinon, le TD/TP se fait en classe entière (Enseignement principal)
                    classEns.stream().filter(e -> e.getGroupeId() == null).forEach(result::add);
                }
            }
            return result;
        }
    }
}
