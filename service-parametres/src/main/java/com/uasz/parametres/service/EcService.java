package com.uasz.parametres.service;

import com.uasz.parametres.model.Ec;
import com.uasz.parametres.repository.EcRepository;
import com.uasz.parametres.exception.DuplicateNameException;
import org.springframework.stereotype.Service;
import org.springframework.data.domain.PageRequest;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
@Slf4j
public class EcService {

    private final EcRepository ecRepository;

    public Ec createEc(Ec ec) {
        if (ec.getCode() == null || ec.getCode().trim().isEmpty()) {
            ec.setCode(generateNextEcCode());
        }
        if (ecRepository.findByCodeIgnoreCase(ec.getCode()).isPresent()) {
            throw new DuplicateNameException("L'EC avec le code " + ec.getCode() + " existe déjà.");
        }
        return ecRepository.save(ec);
    }

    private String generateNextEcCode() {
        List<Ec> ecs = ecRepository.findLatestEcCode(PageRequest.of(0, 1));
        if (ecs.isEmpty())
            return "EC001";
        String lastCode = ecs.get(0).getCode();
        try {
            int lastNum = Integer.parseInt(lastCode.substring(2));
            return String.format("EC%03d", lastNum + 1);
        } catch (Exception e) {
            return "EC001";
        }
    }

    public List<Ec> getAllEcs() {
        return ecRepository.findAll();
    }

    public List<Ec> searchByCriteria(String q, Long semesterId) {
        return ecRepository.findByCriteria(q, semesterId);
    }

    public Optional<Ec> getEcById(Long id) {
        return ecRepository.findById(id);
    }

    public Ec updateEc(Long id, Ec ecDetails) {
        log.info("Updating EC ID: {}, Libelle: {}, UE: {}", id, ecDetails.getLibelle(),
                ecDetails.getUe() != null ? ecDetails.getUe().getId() : "NULL");
        try {
            return ecRepository.findById(id).map(ec -> {
                ec.setLibelle(ecDetails.getLibelle());
                if (ecDetails.getCode() != null && !ecDetails.getCode().trim().isEmpty()) {
                    ec.setCode(ecDetails.getCode());
                }
                ec.setDescription(ecDetails.getDescription());
                ec.setVhcm(ecDetails.getVhcm());
                ec.setVhtd(ecDetails.getVhtd());
                ec.setVhtp(ecDetails.getVhtp());
                ec.setCoefficient(ecDetails.getCoefficient());
                ec.setEcts(ecDetails.getEcts());
                ec.setUe(ecDetails.getUe());
                Ec saved = ecRepository.save(ec);
                log.info("Successfully updated EC ID: {}", id);
                return saved;
            }).orElseThrow(() -> new RuntimeException("EC non trouvé avec l'id " + id));
        } catch (Exception e) {
            log.error("Error updating EC ID: {}: {}", id, e.getMessage(), e);
            throw e;
        }
    }

    public void deleteEc(Long id) {
        ecRepository.deleteById(id);
    }
}
