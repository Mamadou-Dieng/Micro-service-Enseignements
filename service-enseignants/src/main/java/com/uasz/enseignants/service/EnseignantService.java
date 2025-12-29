package com.uasz.enseignants.service;

import com.uasz.enseignants.model.*;
import com.uasz.enseignants.repository.*;
import com.uasz.enseignants.enums.Grade;
import com.uasz.enseignants.client.AuthClient;
import com.uasz.enseignants.client.NotificationClient;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import java.util.List;
import java.util.Optional;
import java.util.Map;
import java.util.HashMap;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Transactional
public class EnseignantService {
    private static final Logger logger = LoggerFactory.getLogger(EnseignantService.class);

    private final EnseignantRepository enseignantRepository;
    private final EnseignantPERRepository perRepository;
    private final EnseignantVacataireRepository vacataireRepository;
    private final AuthClient authClient;
    private final NotificationClient notificationClient;

    // ========== CRUD Général ==========

    public List<Enseignant> findAll() {
        return enseignantRepository.findAll();
    }

    public Optional<Enseignant> findById(Long id) {
        return enseignantRepository.findById(id);
    }

    @Transactional
    public Enseignant createEnseignant(Enseignant enseignant) {
        preparerEnseignant(enseignant);
        return enseignantRepository.save(enseignant);
    }

    /**
     * Logique commune de préparation (Matricule + Compte Utilisateur + N°
     * Recrutement)
     */
    private void preparerEnseignant(Enseignant enseignant) {
        // 1. Génération du matricule si absent
        if (enseignant.getMatricule() == null || enseignant.getMatricule().isEmpty()) {
            enseignant.setMatricule(genererNouveauMatricule());
        }

        // 1b. Génération du numéro de recrutement pour les PER
        if (enseignant instanceof EnseignantPER per) {
            if (per.getNumeroRecrutement() == null || per.getNumeroRecrutement().isEmpty()) {
                per.setNumeroRecrutement(genererNouveauNumeroRecrutement());
            }
        }

        // 2. Validation et nettoyage de l'email
        String email = (enseignant.getEmailProfessionnel() != null) ? enseignant.getEmailProfessionnel().trim() : null;
        if (email != null && enseignant.getId() == null) { // Seulement pour les nouveaux
            if (enseignantRepository.existsByEmailProfessionnelIgnoreCase(email)) {
                throw new com.uasz.enseignants.exception.DuplicateNameException(
                        "Un enseignant avec cet email existe déjà.");
            }
            enseignant.setEmailProfessionnel(email);
        }

        // 3. Création automatique du compte utilisateur
        if (enseignant.getUtilisateurId() == null && email != null) {
            try {
                String tempPassword = UUID.randomUUID().toString().substring(0, 8);
                String username = (enseignant.getPrenom() != null ? enseignant.getPrenom().trim() : "") + " " +
                        (enseignant.getNom() != null ? enseignant.getNom().trim() : "");
                username = username.trim();

                if (username.isEmpty())
                    username = enseignant.getMatricule();

                Map<String, String> userData = new HashMap<>();
                userData.put("username", username);
                userData.put("email", email);
                userData.put("password", tempPassword);
                userData.put("role", "ENSEIGNANT");

                logger.info("Tentative de création de compte utilisateur pour {} ({})", username, email);
                var response = authClient.createUser(userData);
                if (response.getStatusCode().is2xxSuccessful() && response.getBody() != null) {
                    Object idObj = response.getBody().get("id");
                    if (idObj != null) {
                        enseignant.setUtilisateurId(Long.valueOf(idObj.toString()));
                        logger.info("Compte utilisateur créé avec ID: {}", idObj);
                    }
                }
            } catch (Exception e) {
                logger.error("Erreur lors de la création du compte utilisateur pour {}: {}", email, e.getMessage());
            }
        }
    }

    private String genererNouveauMatricule() {
        String lastMatricule = enseignantRepository.findMaxMatricule();
        logger.info("Dernier matricule trouvé en DB : {}", lastMatricule);

        if (lastMatricule == null || lastMatricule.isEmpty()) {
            logger.info("Aucun matricule trouvé, génération de ENS0001");
            return "ENS0001";
        }

        try {
            int lastNum = Integer.parseInt(lastMatricule.substring(3));
            String newMatricule = String.format("ENS%04d", lastNum + 1);
            logger.info("Nouveau matricule généré : {}", newMatricule);
            return newMatricule;
        } catch (Exception e) {
            logger.error("Erreur lors de la génération du matricule à partir de {} : {}", lastMatricule,
                    e.getMessage());
            return "ENS0001";
        }
    }

    private String genererNouveauNumeroRecrutement() {
        int currentYear = java.time.LocalDate.now().getYear();
        String prefix = String.valueOf(currentYear);
        String lastNumStr = perRepository.findMaxNumeroRecrutement();
        logger.info("Dernier numéro de recrutement trouvé en DB : {}", lastNumStr);

        if (lastNumStr == null || lastNumStr.isEmpty() || !lastNumStr.startsWith(prefix)) {
            logger.info("Aucun numéro de recrutement pour l'année {} trouvé, génération de {}0001", prefix, prefix);
            return prefix + "0001";
        }

        try {
            int lastSeq = Integer.parseInt(lastNumStr.substring(4));
            String newNum = String.format("%s%04d", prefix, lastSeq + 1);
            logger.info("Nouveau numéro de recrutement généré : {}", newNum);
            return newNum;
        } catch (Exception e) {
            logger.error("Erreur lors de la génération du numéro de recrutement à partir de {} : {}", lastNumStr,
                    e.getMessage());
            return prefix + "0001";
        }
    }

    public void deleteById(Long id) {
        enseignantRepository.findById(id).ifPresent(enseignant -> {
            if (enseignant.getUtilisateurId() != null) {
                try {
                    authClient.deleteUser(enseignant.getUtilisateurId());
                    logger.info("Compte utilisateur {} supprimé pour l'enseignant {}", enseignant.getUtilisateurId(),
                            id);
                } catch (Exception e) {
                    logger.error("Erreur lors de la suppression du compte utilisateur {} : {}",
                            enseignant.getUtilisateurId(), e.getMessage());
                }
            }
            enseignantRepository.deleteById(id);
        });
    }

    // ========== Recherches Spécifiques ==========

    public Optional<Enseignant> findByMatricule(String matricule) {
        return enseignantRepository.findByMatricule(matricule);
    }

    public Optional<Enseignant> findByEmail(String email) {
        return enseignantRepository.findByEmailProfessionnel(email);
    }

    public Optional<Enseignant> findByUtilisateurId(Long utilisateurId) {
        return enseignantRepository.findByUtilisateurId(utilisateurId);
    }

    public List<Enseignant> findActifs() {
        return enseignantRepository.findByEstActifTrue();
    }

    public List<Enseignant> findNonArchives() {
        return enseignantRepository.findByEstArchiveFalse();
    }

    public List<Enseignant> findByGrade(Grade grade) {
        return enseignantRepository.findByGrade(grade);
    }

    public List<Enseignant> findByNiveauId(Long niveauId) {
        return enseignantRepository.findByNiveauId(niveauId);
    }

    public List<Enseignant> searchByName(String searchTerm) {
        return enseignantRepository.findByNomContainingIgnoreCaseOrPrenomContainingIgnoreCase(searchTerm, searchTerm);
    }

    public List<Enseignant> searchByCriteria(String search, Grade grade, String specialite, Boolean estActif,
            boolean estArchive) {
        return enseignantRepository.findEnseignantsByCriteria(search, grade, specialite, estActif, estArchive);
    }

    // ========== PER Spécifiques ==========

    public List<EnseignantPER> findAllPER() {
        return perRepository.findAll();
    }

    public Optional<EnseignantPER> findPERById(Long id) {
        return perRepository.findById(id);
    }

    public EnseignantPER savePER(EnseignantPER per) {
        if (per.getId() == null)
            preparerEnseignant(per);
        return perRepository.save(per);
    }

    public Optional<EnseignantPER> findPERByNumeroRecrutement(String numeroRecrutement) {
        return perRepository.findByNumeroRecrutement(numeroRecrutement);
    }

    // ========== Vacataires Spécifiques ==========

    public List<EnseignantVacataire> findAllVacataires() {
        return vacataireRepository.findAll();
    }

    public Optional<EnseignantVacataire> findVacataireById(Long id) {
        return vacataireRepository.findById(id);
    }

    public EnseignantVacataire saveVacataire(EnseignantVacataire vacataire) {
        if (vacataire.getId() == null) {
            preparerEnseignant(vacataire);
            if (vacataire.getHeuresMax() == null)
                vacataire.setHeuresMax(0.0);
        }
        return vacataireRepository.save(vacataire);
    }

    @Transactional
    public void ajouterHeuresVacataire(Long id, Double heures) {
        vacataireRepository.findById(id).ifPresent(v -> {
            Double current = v.getHeuresMax() != null ? v.getHeuresMax() : 0.0;
            v.setHeuresMax(current + heures);
            vacataireRepository.save(v);
            logger.info("Incrémentation des heures pour Vacataire ID {}: +{}h (Total: {}h)", id, heures,
                    v.getHeuresMax());
        });
    }

    // ========== Validations ==========

    public boolean existsByMatricule(String matricule) {
        return enseignantRepository.existsByMatricule(matricule);
    }

    public boolean existsByEmail(String email) {
        return enseignantRepository.existsByEmailProfessionnelIgnoreCase(email);
    }

    // ========== Actions ==========

    public Enseignant archiver(Long id) {
        Enseignant enseignant = enseignantRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Enseignant non trouvé"));
        enseignant.setEstArchive(true);
        enseignant.setEstActif(false);
        return enseignantRepository.save(enseignant);
    }

    public Enseignant desarchiver(Long id) {
        Enseignant enseignant = enseignantRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Enseignant non trouvé"));
        enseignant.setEstArchive(false);
        enseignant.setEstActif(true);
        return enseignantRepository.save(enseignant);
    }

    public Enseignant toggleActif(Long id) {
        Enseignant enseignant = enseignantRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Enseignant non trouvé"));
        enseignant.setEstActif(!enseignant.isEstActif());
        return enseignantRepository.save(enseignant);
    }

    // ========== Envoi d'Email ==========

    private void envoyerEmailBienvenue(Enseignant enseignant, String username, String password) {
        try {
            String subject = "Bienvenue à l'UASZ - Vos identifiants de connexion";

            StringBuilder body = new StringBuilder();
            body.append("Bonjour ").append(enseignant.getPrenom()).append(" ").append(enseignant.getNom())
                    .append(",\n\n");
            body.append("Bienvenue à l'Université Assane Seck de Ziguinchor !\n\n");
            body.append("Votre compte enseignant a été créé avec succès. Voici vos informations de connexion :\n\n");
            body.append("═══════════════════════════════════════\n");
            body.append("📋 Matricule : ").append(enseignant.getMatricule()).append("\n");
            body.append("👤 Identifiant de connexion : ").append(enseignant.getEmailProfessionnel()).append("\n");
            body.append("🔑 Mot de passe temporaire : ").append(password).append("\n");
            body.append("═══════════════════════════════════════\n\n");

            if (enseignant.getGrade() != null) {
                body.append("🎓 Grade : ").append(enseignant.getGrade()).append("\n");
            }
            if (enseignant.getSpecialite() != null) {
                body.append("📚 Spécialité : ").append(enseignant.getSpecialite()).append("\n");
            }

            body.append(
                    "\n⚠️ IMPORTANT : Pour des raisons de sécurité, vous devez changer votre mot de passe lors de votre première connexion.\n\n");
            body.append("🌐 Plateforme : http://localhost:3000\n\n");
            body.append("Si vous rencontrez des difficultés, n'hésitez pas à contacter le service informatique.\n\n");
            body.append("Cordialement,\n");
            body.append("L'équipe UASZ\n");
            body.append("\"L'excellence, ma référence\"");

            // Envoyer l'email via NotificationClient
            Map<String, String> emailData = new HashMap<>();
            emailData.put("to", enseignant.getEmailProfessionnel());
            emailData.put("subject", subject);
            emailData.put("body", body.toString());

            try {
                notificationClient.sendEmail(emailData);
                logger.info("Email de bienvenue envoyé avec succès à {}", enseignant.getEmailProfessionnel());
            } catch (Exception e) {
                logger.error("Erreur lors de l'envoi de l'email à {} : {}", enseignant.getEmailProfessionnel(),
                        e.getMessage());
                // Log les informations pour que l'admin puisse les communiquer manuellement
                logger.info("=== INFORMATIONS DE CONNEXION (Email non envoyé) ===");
                logger.info("Destinataire: {}", enseignant.getEmailProfessionnel());
                logger.info("Matricule: {}", enseignant.getMatricule());
                logger.info("Identifiant de connexion: {}", enseignant.getEmailProfessionnel());
                logger.info("Mot de passe temporaire: {}", password);
                logger.info("===================================================");
            }

        } catch (Exception e) {
            logger.error("Erreur lors de la préparation de l'email: {}", e.getMessage());
        }
    }
}
