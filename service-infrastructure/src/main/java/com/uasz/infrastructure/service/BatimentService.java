package com.uasz.infrastructure.service;

import com.uasz.infrastructure.client.PlanificationClient;
import com.uasz.infrastructure.exception.ResourceInUseException;
import com.uasz.infrastructure.model.Batiment;
import com.uasz.infrastructure.model.Salle;
import com.uasz.infrastructure.repository.BatimentRepository;
import com.uasz.infrastructure.exception.DuplicateNameException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import lombok.RequiredArgsConstructor;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class BatimentService {

    private final BatimentRepository batimentRepository;
    private final PlanificationClient planificationClient;

    @Transactional
    public void updateCountOnly(Batiment batiment) {
        batimentRepository.save(batiment);
    }

    @Transactional
    public Batiment saveOrUpdate(Batiment batiment) {
        String nomNettoye = (batiment.getNom() != null) ? batiment.getNom().trim() : "";
        batiment.setNom(nomNettoye);

        if (batiment.getNombreSalle() < 0) {
            batiment.setNombreSalle(0);
        }

        if (batiment.getId() == null) {
            if (batimentRepository.findByNomIgnoreCase(nomNettoye).isPresent()) {
                throw new DuplicateNameException("Un bâtiment avec le nom '" + nomNettoye + "' existe déjà.");
            }
            creerSallesAutomatiquement(batiment);
        } else {
            Batiment existant = batimentRepository.findById(batiment.getId())
                    .orElseThrow(() -> new IllegalArgumentException("Bâtiment non trouvé"));

            // IMPORTANT: Récupérer les salles existantes car elles ne sont pas envoyées par
            // le JSON (@JsonIgnore)
            batiment.setSalles(existant.getSalles());

            if (batimentRepository.findByNomIgnoreCaseAndIdNot(nomNettoye, batiment.getId()).isPresent()) {
                throw new DuplicateNameException("Un autre bâtiment porte déjà le nom '" + nomNettoye + "'.");
            }

            // Si le nom a changé, on renomme toutes les salles existantes
            if (!existant.getNom().equals(nomNettoye)) {
                renommerSalles(batiment, nomNettoye);
            }

            ajusterNombreSalles(batiment, batiment.getSalles().size());
        }
        return batimentRepository.save(batiment);
    }

    private void creerSallesAutomatiquement(Batiment batiment) {
        int nbSalles = batiment.getNombreSalle();
        if (batiment.getSalles() == null) {
            batiment.setSalles(new ArrayList<>());
        }
        String prefix = genererPrefixe(batiment.getNom());
        for (int i = 1; i <= nbSalles; i++) {
            Salle salle = new Salle();
            salle.setNumero(prefix + "-" + String.format("%02d", i));
            salle.setCapacite(30);
            salle.setBatiment(batiment);
            batiment.getSalles().add(salle);
        }
    }

    private void renommerSalles(Batiment batiment, String nouveauNom) {
        String prefix = genererPrefixe(nouveauNom);
        List<Salle> salles = batiment.getSalles();
        for (int i = 0; i < salles.size(); i++) {
            salles.get(i).setNumero(prefix + "-" + String.format("%02d", i + 1));
        }
    }

    private void ajusterNombreSalles(Batiment batiment, int ancienNb) {
        int nouveauNb = batiment.getNombreSalle();
        String prefix = genererPrefixe(batiment.getNom());

        if (nouveauNb > ancienNb) {
            // Ajouter des salles
            for (int i = ancienNb + 1; i <= nouveauNb; i++) {
                Salle salle = new Salle();
                salle.setNumero(prefix + "-" + String.format("%02d", i));
                salle.setCapacite(30);
                salle.setBatiment(batiment);
                batiment.getSalles().add(salle);
            }
        } else if (nouveauNb < ancienNb) {
            // Supprimer des salles (par la fin)
            int aSupprimer = ancienNb - nouveauNb;
            for (int i = 0; i < aSupprimer; i++) {
                int lastIndex = batiment.getSalles().size() - 1;
                if (lastIndex >= 0) {
                    Salle salle = batiment.getSalles().get(lastIndex);
                    // Vérifier si la salle est utilisée dans planification-service
                    if (planificationClient.countSeancesBySalle(salle.getId()) > 0) {
                        throw new ResourceInUseException("Impossible de réduire le nombre de salles : la salle "
                                + salle.getNumero() + " est actuellement assignée à une ou plusieurs séances.");
                    }
                    batiment.getSalles().remove(lastIndex);
                }
            }
        }
    }

    private String genererPrefixe(String nom) {
        if (nom == null || nom.trim().isEmpty())
            return "S";
        String[] words = nom.trim().split("\\s+");
        if (words.length >= 2) {
            StringBuilder sb = new StringBuilder();
            for (int i = 0; i < Math.min(words.length, 3); i++) {
                sb.append(words[i].charAt(0));
            }
            return sb.toString().toUpperCase();
        }
        return nom.length() > 3 ? nom.substring(0, 3).toUpperCase() : nom.toUpperCase();
    }

    public List<Batiment> findAll() {
        return batimentRepository.findAll();
    }

    public Optional<Batiment> findById(Long id) {
        return batimentRepository.findById(id);
    }

    @Transactional
    public void deleteById(Long id) {
        batimentRepository.deleteById(id);
    }

    public List<Batiment> searchByNom(String q) {
        return batimentRepository.findByNomContainingIgnoreCase(q);
    }
}
