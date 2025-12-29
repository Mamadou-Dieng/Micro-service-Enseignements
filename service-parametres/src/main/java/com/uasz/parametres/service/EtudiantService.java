package com.uasz.parametres.service;

import com.uasz.parametres.model.Etudiant;
import com.uasz.parametres.repository.EtudiantRepository;
import com.uasz.parametres.client.AuthClient;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import java.util.List;
import java.util.Optional;
import java.util.Map;
import java.util.HashMap;
import java.security.SecureRandom;

@Service
@RequiredArgsConstructor
@Transactional
public class EtudiantService {
    private static final Logger logger = LoggerFactory.getLogger(EtudiantService.class);
    private static final String CHARACTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
    private static final SecureRandom random = new SecureRandom();

    private final EtudiantRepository etudiantRepository;
    private final AuthClient authClient;
    private final com.uasz.parametres.client.NotificationClient notificationClient;
    private final com.uasz.parametres.repository.ClasseRepository classeRepository;
    private final com.uasz.parametres.repository.GroupeRepository groupeRepository;

    public List<Etudiant> getAllEtudiants() {
        return etudiantRepository.findAll();
    }

    public Optional<Etudiant> getEtudiantById(Long id) {
        return etudiantRepository.findById(id);
    }

    public Optional<Etudiant> getEtudiantByUtilisateurId(Long utilisateurId) {
        return etudiantRepository.findByUtilisateurId(utilisateurId);
    }

    @Transactional
    public Etudiant createEtudiant(Etudiant etudiant) {
        try {
            // 1. Générer le matricule automatiquement
            String matricule = genererNouveauMatricule();
            etudiant.setMatricule(matricule);

            // 2. Générer un mot de passe temporaire
            String motDePasseTemporaire = genererMotDePasse(8);

            // 3. Créer le compte utilisateur via AuthClient
            Map<String, String> userData = new HashMap<>();
            userData.put("username", etudiant.getEmail());
            userData.put("email", etudiant.getEmail());
            userData.put("password", motDePasseTemporaire);
            userData.put("role", "ETUDIANT");
            userData.put("role", "ETUDIANT");
            // userData.put("mustChangePassword", "true"); // Removed to avoid 400 Bad
            // Request (handled in Auth service)

            try {
                var response = authClient.createUser(userData);
                if (response.getStatusCode().is2xxSuccessful() && response.getBody() != null) {
                    Object userIdObj = response.getBody().get("id");
                    if (userIdObj != null) {
                        Long userId = Long.valueOf(userIdObj.toString());
                        etudiant.setUtilisateurId(userId);
                        logger.info("Compte utilisateur créé avec succès pour l'étudiant {} (ID: {})",
                                etudiant.getEmail(), userId);
                    }
                } else {
                    logger.error("Echec création user Auth: Status {}", response.getStatusCode());
                    throw new RuntimeException("Echec de la création du compte utilisateur dans Auth-Service");
                }
            } catch (Exception e) {
                logger.error("Erreur CRITIQUE lors de la création du compte utilisateur pour {}: {}",
                        etudiant.getEmail(), e.getMessage());
                throw new RuntimeException("Erreur de communication avec Auth-Service: " + e.getMessage());
            }

            // 4. Sauvegarder l'étudiant
            Etudiant savedEtudiant = etudiantRepository.save(etudiant);

            // 5. Envoyer l'email de bienvenue
            if (savedEtudiant.getUtilisateurId() != null) {
                envoyerEmailBienvenue(savedEtudiant, motDePasseTemporaire);
            }

            return savedEtudiant;

        } catch (Exception e) {
            logger.error("Erreur lors de la création de l'étudiant: {}", e.getMessage());
            throw new RuntimeException("Erreur lors de la création de l'étudiant: " + e.getMessage());
        }
    }

    private String genererNouveauMatricule() {
        Optional<Etudiant> lastEtudiant = etudiantRepository.findTopByOrderByIdDesc();

        if (lastEtudiant.isEmpty()) {
            return "ETU0001";
        }

        String lastMatricule = lastEtudiant.get().getMatricule();
        if (lastMatricule == null || !lastMatricule.startsWith("ETU")) {
            return "ETU0001";
        }

        try {
            int lastNumber = Integer.parseInt(lastMatricule.substring(3));
            return String.format("ETU%04d", lastNumber + 1);
        } catch (Exception e) {
            logger.error("Erreur lors de la génération du matricule: {}", e.getMessage());
            return "ETU0001";
        }
    }

    private String genererMotDePasse(int length) {
        StringBuilder password = new StringBuilder(length);
        for (int i = 0; i < length; i++) {
            password.append(CHARACTERS.charAt(random.nextInt(CHARACTERS.length())));
        }
        return password.toString();
    }

    private void envoyerEmailBienvenue(Etudiant etudiant, String motDePasse) {
        try {
            Map<String, String> emailData = new HashMap<>();
            emailData.put("to", etudiant.getEmail());
            emailData.put("subject", "Bienvenue sur la plateforme Gestion Enseignements");
            String body = String.format("""
                    Bonjour %s %s,

                    Votre compte a été créé avec succès.
                    Voici vos identifiants de connexion :

                    Matricule : %s
                    Email : %s
                    Mot de passe temporaire : %s

                    Veuillez changer votre mot de passe lors de la première connexion.

                    Cordialement,
                    L'équipe administrative
                    """,
                    etudiant.getPrenom(), etudiant.getNom(),
                    etudiant.getMatricule(),
                    etudiant.getEmail(),
                    motDePasse);
            emailData.put("body", body);

            notificationClient.sendEmail(emailData);

            logger.info("Email de bienvenue envoyé à {}", etudiant.getEmail());
        } catch (Exception e) {
            logger.error("Erreur lors de l'envoi de l'email: {}", e.getMessage());
        }
    }

    public void deleteEtudiant(Long id) {
        etudiantRepository.deleteById(id);
    }

    @Transactional
    public Etudiant updateEtudiant(Long id, Etudiant details) {
        Etudiant etudiant = etudiantRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Étudiant non trouvé avec l'id : " + id));

        etudiant.setNom(details.getNom());
        etudiant.setPrenom(details.getPrenom());
        etudiant.setEmail(details.getEmail());

        if (details.getClasse() != null && details.getClasse().getId() != null) {
            classeRepository.findById(details.getClasse().getId()).ifPresent(etudiant::setClasse);
        } else {
            etudiant.setClasse(null);
        }

        if (details.getGroupe() != null && details.getGroupe().getId() != null) {
            groupeRepository.findById(details.getGroupe().getId()).ifPresent(etudiant::setGroupe);
        } else {
            etudiant.setGroupe(null);
        }

        // Note: On ne met pas à jour le matricule ni l'utilisateurId ici par sécurité

        return etudiantRepository.save(etudiant);
    }
}
