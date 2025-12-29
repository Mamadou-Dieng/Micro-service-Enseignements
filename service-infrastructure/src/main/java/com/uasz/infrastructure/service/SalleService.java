package com.uasz.infrastructure.service;

import com.uasz.infrastructure.client.PlanificationClient;
import com.uasz.infrastructure.exception.ResourceInUseException;
import com.uasz.infrastructure.model.Batiment;
import com.uasz.infrastructure.model.Salle;
import com.uasz.infrastructure.repository.SalleRepository;
import com.uasz.infrastructure.exception.DuplicateNameException;
import com.uasz.infrastructure.exception.CapacityExceededException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import lombok.RequiredArgsConstructor;
import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class SalleService {

    private final SalleRepository salleRepository;
    private final BatimentService batimentService;
    private final PlanificationClient planificationClient;

    @Transactional
    public Salle saveOrUpdate(Salle salle) {
        if (salle.getBatiment() == null || salle.getBatiment().getId() == null) {
            throw new IllegalArgumentException("La salle doit être rattachée à un bâtiment.");
        }

        Long batimentId = salle.getBatiment().getId();
        Batiment targetBatiment = batimentService.findById(batimentId)
                .orElseThrow(() -> new IllegalArgumentException("Bâtiment non trouvé avec l'id: " + batimentId));

        if (salle.getId() == null) {
            if (salleRepository.findByNumeroAndBatimentId(salle.getNumero(), batimentId).isPresent()) {
                throw new DuplicateNameException("Le numéro de salle " + salle.getNumero() + " existe déjà.");
            }
            salle.setBatiment(targetBatiment);
        } else {
            Salle existingSalle = salleRepository.findById(salle.getId())
                    .orElseThrow(() -> new IllegalArgumentException("Salle non trouvée"));

            // Si changement de bâtiment
            if (!existingSalle.getBatiment().getId().equals(batimentId)) {
                if (planificationClient.countSeancesBySalle(salle.getId()) > 0) {
                    throw new ResourceInUseException(
                            "Impossible de déplacer la salle : elle est assignée à une séance.");
                }
                salle.setBatiment(targetBatiment);
            } else {
                salle.setBatiment(existingSalle.getBatiment());
            }

            if (salleRepository.findByNumeroAndBatimentIdAndIdNot(salle.getNumero(), batimentId, salle.getId())
                    .isPresent()) {
                throw new DuplicateNameException("Le numéro de salle " + salle.getNumero() + " existe déjà.");
            }
        }
        Salle saved = salleRepository.save(salle);

        // Mettre à jour les compteurs des bâtiments concernés
        targetBatiment.setNombreSalle(salleRepository.countByBatimentId(batimentId).intValue());
        batimentService.updateCountOnly(targetBatiment);

        return saved;
    }

    public List<Salle> findAll() {
        return salleRepository.findAll();
    }

    public Optional<Salle> findById(Long id) {
        return salleRepository.findById(id);
    }

    @Transactional
    public void deleteById(Long id) {
        Salle salle = salleRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Salle non trouvée"));

        if (planificationClient.countSeancesBySalle(id) > 0) {
            throw new ResourceInUseException("Impossible de supprimer la salle : elle est assignée à une séance.");
        }

        // Mettre à jour le compteur du bâtiment
        Batiment batiment = salle.getBatiment();
        salleRepository.delete(salle);

        if (batiment != null) {
            batiment.setNombreSalle(salleRepository.countByBatimentId(batiment.getId()).intValue());
            batimentService.updateCountOnly(batiment);
        }
    }

    public List<Salle> searchByNumero(String q) {
        return salleRepository.findByNumeroContainingIgnoreCase(q);
    }
}
