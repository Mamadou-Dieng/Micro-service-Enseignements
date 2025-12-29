package com.uasz.auth.service;

import com.uasz.auth.dto.AuthResponse;
import com.uasz.auth.dto.LoginRequest;
import com.uasz.auth.dto.RegisterRequest;
import com.uasz.auth.model.Utilisateur;
import com.uasz.auth.repository.UtilisateurRepository;
import com.uasz.auth.util.JwtUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class AuthService {

        private final UtilisateurRepository utilisateurRepository;
        private final PasswordEncoder passwordEncoder;
        private final JwtUtil jwtUtil;
        private final AuthenticationManager authenticationManager;
        private final EmailService emailService;

        public AuthResponse register(RegisterRequest request) {
                if (utilisateurRepository.existsByUsername(request.getUsername())) {
                        throw new RuntimeException("Username already exists");
                }
                if (utilisateurRepository.existsByEmail(request.getEmail())) {
                        throw new RuntimeException("Email already exists");
                }

                Utilisateur utilisateur = new Utilisateur();
                utilisateur.setUsername(request.getUsername());
                utilisateur.setPassword(passwordEncoder.encode(request.getPassword()));
                utilisateur.setEmail(request.getEmail());
                utilisateur.setRole(Utilisateur.Role.valueOf(request.getRole().toUpperCase()));
                utilisateur.setEnabled(true);
                utilisateur.setMustChangePassword(false); // Self-register = no forced change usually

                Utilisateur savedUser = utilisateurRepository.save(utilisateur);

                return generateAuthResponse(savedUser);
        }

        @Transactional
        public Utilisateur createUserWithTempPassword(Utilisateur user, String tempPassword) {
                user.setPassword(passwordEncoder.encode(tempPassword));
                user.setMustChangePassword(true);
                user.setEnabled(true);

                Utilisateur saved = utilisateurRepository.save(user);
                emailService.sendLoginInfo(user.getEmail(), tempPassword);
                return saved;
        }

        public AuthResponse login(LoginRequest request) {
                System.out.println("DEBUG: Authentification via AuthenticationManager pour " + request.getEmail());
                authenticationManager.authenticate(
                                new UsernamePasswordAuthenticationToken(request.getEmail(), request.getPassword()));

                System.out.println("DEBUG: Authentification réussie. Recherche de l'utilisateur...");
                Utilisateur utilisateur = utilisateurRepository.findByEmail(request.getEmail())
                                .orElseThrow(() -> new RuntimeException("Utilisateur non trouvé"));

                System.out.println("DEBUG: Utilisateur trouvé: " + utilisateur.getUsername() + " (ID: "
                                + utilisateur.getId() + ")");

                // Check if disabled
                if (!utilisateur.getEnabled()) {
                        System.out.println("DEBUG: Compte désactivé pour " + request.getEmail());
                        throw new RuntimeException("Compte désactivé");
                }

                System.out.println("DEBUG: Génération de la réponse AuthResponse...");
                AuthResponse response = generateAuthResponse(utilisateur);
                System.out.println("DEBUG: Réponse générée avec succès.");
                return response;
        }

        @Transactional
        public void changePassword(Long userId, String oldPassword, String newPassword) {
                Utilisateur user = utilisateurRepository.findById(userId)
                                .orElseThrow(() -> new RuntimeException("User not found"));

                if (!passwordEncoder.matches(oldPassword, user.getPassword())) {
                        throw new RuntimeException("Ancien mot de passe incorrect");
                }

                user.setPassword(passwordEncoder.encode(newPassword));
                user.setMustChangePassword(false);
                utilisateurRepository.save(user);
        }

        @Transactional
        public void resetPasswordByEmail(String email, String newPassword) {
                Utilisateur user = utilisateurRepository.findByEmail(email)
                                .orElseThrow(() -> new RuntimeException(
                                                "Utilisateur non trouvé avec l'email: " + email));
                user.setPassword(passwordEncoder.encode(newPassword));
                user.setMustChangePassword(false);
                utilisateurRepository.save(user);
        }

        public java.util.List<Utilisateur> getAllUsers() {
                return utilisateurRepository.findAll();
        }

        public void toggleUserStatus(Long userId, boolean active) {
                Utilisateur user = utilisateurRepository.findById(userId)
                                .orElseThrow(() -> new RuntimeException("User not found"));
                user.setEnabled(active);
                utilisateurRepository.save(user);
        }

        @Transactional
        public void deleteUser(Long id) {
                if (!utilisateurRepository.existsById(id)) {
                        throw new RuntimeException("Utilisateur non trouvé");
                }
                utilisateurRepository.deleteById(id);
        }

        private AuthResponse generateAuthResponse(Utilisateur user) {
                System.out.println("DEBUG: Génération du JWT pour " + user.getEmail());
                String token = jwtUtil.generateToken(user.getEmail(), user.getRole().name(), user.getId());
                System.out.println("DEBUG: JWT généré. Génération du Refresh Token...");
                String refreshToken = jwtUtil.generateRefreshToken(user.getEmail());
                return new AuthResponse(token, refreshToken, user.getUsername(), user.getEmail(), user.getRole().name(),
                                user.getId());
        }

        public Utilisateur getUserById(Long id) {
                return utilisateurRepository.findById(id).orElseThrow(() -> new RuntimeException("User not found"));
        }

        public Utilisateur getUserByUsername(String username) {
                return utilisateurRepository.findByUsername(username)
                                .orElseThrow(() -> new RuntimeException("User not found"));
        }
}
