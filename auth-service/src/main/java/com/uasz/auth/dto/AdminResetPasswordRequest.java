package com.uasz.auth.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class AdminResetPasswordRequest {
    @NotBlank
    @Email
    private String email;

    @NotBlank
    private String newPassword;
}
