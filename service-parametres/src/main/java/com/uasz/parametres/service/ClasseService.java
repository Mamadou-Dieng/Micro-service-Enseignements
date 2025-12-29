package com.uasz.parametres.service;

import com.uasz.parametres.model.Classe;
import com.uasz.parametres.model.Groupe;
import com.uasz.parametres.repository.ClasseRepository;
import com.uasz.parametres.repository.GroupeRepository;
import com.uasz.parametres.exception.DuplicateNameException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import lombok.RequiredArgsConstructor;
import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class ClasseService {

    private final ClasseRepository classeRepository;
    private final GroupeRepository groupeRepository;
    private final com.uasz.parametres.client.PlanificationClient planificationClient;

    @Transactional
    public Classe createClasse(Classe classe, int nbGroupes) {
        String nom = classe.getNom().trim();
        if (classeRepository.findByNomIgnoreCase(nom).isPresent()) {
            throw new DuplicateNameException("La classe " + nom + " existe déjà.");
        }
        classe.setNom(nom);
        Classe saved = classeRepository.save(classe);

        if (nbGroupes > 0) {
            for (int i = 1; i <= nbGroupes; i++) {
                Groupe groupe = new Groupe();
                groupe.setNom("Groupe " + i);
                groupe.setClasse(saved);
                groupeRepository.save(groupe);
            }
        }
        return saved;
    }

    public List<Classe> getAllClasses() {
        return classeRepository.findAll();
    }

    public List<Classe> searchByCriteria(String q, Long formationId, Long niveauId, Long semestreId) {
        return classeRepository.findByCriteria(q, formationId, niveauId, semestreId);
    }

    public Optional<Classe> getClasseById(Long id) {
        return classeRepository.findById(id);
    }

    @Transactional
    public Classe updateClasse(Long id, Classe newClasse, int nouveauNombreGroupes) {
        Classe existing = classeRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Classe non trouvée"));

        // Mise à jour des champs simples
        existing.setNom(newClasse.getNom());
        existing.setEffectif(newClasse.getEffectif());
        existing.setFormation(newClasse.getFormation());
        existing.setSemestres(newClasse.getSemestres());
        existing.setTypePlanning(newClasse.getTypePlanning());

        // Logique de synchronisation des groupes
        List<Groupe> currentGroupes = existing.getGroupes();
        int currentCount = currentGroupes.size();

        if (nouveauNombreGroupes > currentCount) {
            // Ajouter des groupes
            for (int i = currentCount + 1; i <= nouveauNombreGroupes; i++) {
                Groupe groupe = new Groupe();
                groupe.setNom("Groupe " + i);
                groupe.setClasse(existing);
                currentGroupes.add(groupe);
            }
        } else if (nouveauNombreGroupes < currentCount) {
            // Supprimer des groupes (en partant de la fin)
            while (currentGroupes.size() > nouveauNombreGroupes) {
                Groupe groupeToDelete = currentGroupes.get(currentGroupes.size() - 1);
                // Supprimer les séances associées avant de supprimer le groupe
                try {
                    planificationClient.deleteSeancesByGroupe(groupeToDelete.getId());
                } catch (Exception e) {
                    // Log error but continue (or throw if critical)
                    System.err.println("Erreur lors de la suppression des séances du groupe " + groupeToDelete.getId()
                            + ": " + e.getMessage());
                }
                currentGroupes.remove(currentGroupes.size() - 1);
            }
        }

        return classeRepository.save(existing);
    }

    public void deleteClasse(Long id) {
        classeRepository.deleteById(id);
    }
}
