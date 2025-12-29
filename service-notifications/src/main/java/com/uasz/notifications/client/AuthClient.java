package com.uasz.notifications.client;

import com.uasz.notifications.dto.UtilisateurDTO;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

@FeignClient(name = "auth-service")
public interface AuthClient {
    @GetMapping("/api/auth/profile/{id}")
    UtilisateurDTO getUserById(@PathVariable("id") Long id);
}
