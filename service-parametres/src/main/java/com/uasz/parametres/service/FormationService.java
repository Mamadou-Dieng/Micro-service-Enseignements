package com.uasz.parametres.service;

import com.uasz.parametres.model.Formation;
import com.uasz.parametres.repository.FormationRepository;
import com.uasz.parametres.exception.DuplicateNameException;
import com.uasz.parametres.model.Niveau;
import com.uasz.parametres.model.Semestre;
import com.uasz.parametres.repository.NiveauRepository;
import com.uasz.parametres.repository.SemestreRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import lombok.RequiredArgsConstructor;
import java.util.List;
import java.util.Optional;
import java.time.Instant;

@Service
@RequiredArgsConstructor
public class FormationService {

    private final FormationRepository formationRepository;
    private final NiveauRepository niveauRepository;
    private final SemestreRepository semestreRepository;

    @Transactional
    public Formation createFormation(Formation formation) {
        String generatedCode = generateNextFormationCode();
        formation.setCode(generatedCode);

        if (formation.getDateCreation() == null) {
            formation.setDateCreation(Instant.now());
        }

        Formation savedFormation = formationRepository.saveAndFlush(formation);
        System.out.println("DEBUG: Formation saved with ID: " + savedFormation.getId());

        // Automatiquement créer les deux semestres associés
        Niveau inputNiveau = formation.getNiveau();
        if (inputNiveau != null && inputNiveau.getId() != null) {
            System.out.println("DEBUG: Attempting to create semesters for Niveau ID: " + inputNiveau.getId());
            Niveau niveau = niveauRepository.findById(inputNiveau.getId()).orElse(null);

            if (niveau != null) {
                System.out.println(
                        "DEBUG: Niveau found: " + niveau.getLibelle() + " (Numero: " + niveau.getNumero() + ")");
                int n1 = niveau.getNumero() * 2 - 1;
                int n2 = niveau.getNumero() * 2;

                Semestre s1 = new Semestre();
                s1.setLibelle("S" + n1);
                s1.setNom("Semestre " + n1 + " (" + savedFormation.getNom() + ")");
                s1.setNumero(n1);
                s1.setNiveau(niveau);
                s1.setFormation(savedFormation);
                semestreRepository.save(s1);
                System.out.println("DEBUG: Created S" + n1);

                Semestre s2 = new Semestre();
                s2.setLibelle("S" + n2);
                s2.setNom("Semestre " + n2 + " (" + savedFormation.getNom() + ")");
                s2.setNumero(n2);
                s2.setNiveau(niveau);
                s2.setFormation(savedFormation);
                semestreRepository.save(s2);
                System.out.println("DEBUG: Created S" + n2);

                semestreRepository.flush();
                System.out.println("DEBUG: Semesters flushed to database.");
            } else {
                System.err.println("ERROR: Niveau ID " + inputNiveau.getId() + " not found in DB!");
            }
        } else {
            System.err.println("WARNING: Formation created without Level, skipping semester automation.");
        }

        return savedFormation;
    }

    private String generateNextFormationCode() {
        List<Formation> formations = formationRepository.findLastFormationCode();
        if (formations.isEmpty()) {
            return "F0001";
        }
        String lastCode = formations.get(0).getCode();
        try {
            int lastNumber = Integer.parseInt(lastCode.substring(1));
            return String.format("F%04d", lastNumber + 1);
        } catch (Exception e) {
            return "F0001";
        }
    }

    public List<Formation> getAllFormations() {
        return formationRepository.findAll();
    }

    public Optional<Formation> getFormationById(Long id) {
        return formationRepository.findById(id);
    }

    public Formation updateFormation(Long id, Formation details) {
        Formation existing = formationRepository.findById(id).orElseThrow();
        existing.setNom(details.getNom());
        existing.setDescription(details.getDescription());
        // Code is usually not updated
        if (details.getFiliere() != null)
            existing.setFiliere(details.getFiliere());
        if (details.getNiveau() != null)
            existing.setNiveau(details.getNiveau());
        return formationRepository.save(existing);
    }

    public void deleteFormation(Long id) {
        formationRepository.deleteById(id);
    }
}
