package com.uasz.auth.config;

import com.uasz.auth.model.Utilisateur;
import com.uasz.auth.model.Utilisateur.Role;
import com.uasz.auth.repository.UtilisateurRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Component
@RequiredArgsConstructor
@Slf4j
public class AdminInitializer implements CommandLineRunner {

    private final UtilisateurRepository utilisateurRepository;
    private final PasswordEncoder passwordEncoder;

    // Valeurs par défaut de l'Admin (identiques au monolithe)
    private static final String ADMIN_EMAIL = "diengmd2019@gmail.com";
    private static final String ADMIN_PASSWORD = "Admin2026";
    private static final String ADMIN_USERNAME = "Mamadou Dieng";

    @Override
    public void run(String... args) throws Exception {
        if (utilisateurRepository.findByEmail(ADMIN_EMAIL).isEmpty()) {
            Utilisateur admin = new Utilisateur();
            admin.setUsername(ADMIN_USERNAME);
            admin.setEmail(ADMIN_EMAIL);
            admin.setPassword(passwordEncoder.encode(ADMIN_PASSWORD));
            admin.setRole(Role.ADMIN);
            admin.setEnabled(true);
            admin.setMustChangePassword(false);

            utilisateurRepository.save(admin);
            log.info("✅ Compte administrateur initial créé dans auth-service : {}", ADMIN_EMAIL);
        } else {
            log.info("ℹ️ Le compte administrateur '{}' existe déjà.", ADMIN_EMAIL);
        }
    }
}
