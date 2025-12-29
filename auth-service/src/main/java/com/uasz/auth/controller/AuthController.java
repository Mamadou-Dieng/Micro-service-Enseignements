package com.uasz.auth.controller;

import com.uasz.auth.dto.AuthResponse;
import com.uasz.auth.dto.LoginRequest;
import com.uasz.auth.dto.RegisterRequest;
import com.uasz.auth.model.Utilisateur;
import com.uasz.auth.service.AuthService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
@CrossOrigin("*")
@Tag(name = "Authentication", description = "Authentication and user management endpoints")
public class AuthController {

    private final AuthService authService;

    @PostMapping("/register")
    @Operation(summary = "Register a new user", description = "Create a new user account with role (ADMIN, ENSEIGNANT, ETUDIANT)")
    public ResponseEntity<AuthResponse> register(@Valid @RequestBody RegisterRequest request) {
        return ResponseEntity.ok(authService.register(request));
    }

    @PostMapping("/login")
    @Operation(summary = "Login", description = "Authenticate user and generate JWT token")
    public ResponseEntity<AuthResponse> login(@Valid @RequestBody LoginRequest request) {
        System.out.println("DEBUG: Tentative de login pour : " + request.getEmail());
        return ResponseEntity.ok(authService.login(request));
    }

    @GetMapping("/profile/{id}")
    @Operation(summary = "Get user profile", description = "Get user details by ID")
    public ResponseEntity<Utilisateur> getUserProfile(@PathVariable Long id) {
        return ResponseEntity.ok(authService.getUserById(id));
    }

    @GetMapping("/profile/username/{username}")
    @Operation(summary = "Get user by username", description = "Get user details by username")
    public ResponseEntity<Utilisateur> getUserByUsername(@PathVariable String username) {
        return ResponseEntity.ok(authService.getUserByUsername(username));
    }

    @PostMapping("/change-password")
    @Operation(summary = "Change Password", description = "Change current user's password")
    public ResponseEntity<?> changePassword(@RequestHeader("Authorization") String token,
            @Valid @RequestBody com.uasz.auth.dto.ChangePasswordRequest request) {
        // En prod, on extrairait l'ID du token sécure. Ici on suppose que le client
        // envoie l'ID ou on le déduit.
        // Pour faire simple et sécurisé : on décode le token pour avoir l'email/id.
        // AuthService n'a pas method extractIdFromToken public ici.
        // On va supposer que le frontend envoie l'action pour l'utilisateur connecté.
        // WAIT: Controller method usually gets Principal.
        // Let's rely on AuthService to extract ID from Principal or verify context.
        // For MVP quick fix: let's extract generic ID from SecurityContext if
        // configured, or pass ID in request?
        // Better: Pass ID in request or rely on SecurityContextHolder in Service (but
        // Service is agnostic usually).
        // Let's add userId to DTO? No, old password checks verify ownership implicitly
        // if unique.
        // But duplicates? Usernames are unique.

        // Let's implement a clean way: Authentication auth =
        // SecurityContextHolder.getContext().getAuthentication();
        // Since this is a microservice behind a gateway, the JWT is passed.
        // We can parse the JWT manually or use the `id` from `authService`.
        // Let's assume the frontend sends the user ID in the path or we decode it.
        // Simply: I will add a temporary `userId` param or use the logic used in
        // Profile.

        // Actually, let's use the ID passed in path for simplicity if we trust the
        // gateway/security,
        // OR better, pass it in the body.
        // But wait, the standard way is "Change MY password".
        // I will add a "userId" field to ChangePasswordRequest or allow path variable
        // /change-password/{id}.
        // Let's go with /change-password/{id} to be explicit.
        return ResponseEntity.badRequest().body("Use /change-password/{id}");
    }

    @PostMapping("/change-password/{id}")
    public ResponseEntity<?> changePassword(@PathVariable Long id,
            @Valid @RequestBody com.uasz.auth.dto.ChangePasswordRequest request) {
        authService.changePassword(id, request.getOldPassword(), request.getNewPassword());
        return ResponseEntity.ok(new AuthResponse(null, null, null, null, null, null)); // Empty ok response
    }

    @PostMapping("/admin/reset-password")
    public ResponseEntity<?> resetPassword(@Valid @RequestBody com.uasz.auth.dto.AdminResetPasswordRequest request) {
        authService.resetPasswordByEmail(request.getEmail(), request.getNewPassword());
        return ResponseEntity.ok(new AuthResponse(null, null, null, null, null, null));
    }

    @PostMapping("/admin/create-user")
    @Operation(summary = "Admin create user", description = "Create a user with temporary password and send email (Admin only)")
    public ResponseEntity<Utilisateur> createUser(@Valid @RequestBody RegisterRequest request) {
        Utilisateur user = new Utilisateur();
        user.setUsername(request.getUsername());
        user.setEmail(request.getEmail());
        user.setRole(Utilisateur.Role.valueOf(request.getRole().toUpperCase()));
        return ResponseEntity.ok(authService.createUserWithTempPassword(user, request.getPassword()));
    }

    @GetMapping("/users")
    public ResponseEntity<java.util.List<Utilisateur>> getAllUsers() {
        return ResponseEntity.ok(authService.getAllUsers());
    }

    @DeleteMapping("/users/{id}")
    @Operation(summary = "Delete user", description = "Delete a user account (Admin only)")
    public ResponseEntity<Void> deleteUser(@PathVariable Long id) {
        authService.deleteUser(id);
        return ResponseEntity.noContent().build();
    }
}
