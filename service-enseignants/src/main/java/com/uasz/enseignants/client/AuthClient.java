package com.uasz.enseignants.client;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import java.util.Map;

@FeignClient(name = "auth-service", url = "${auth.service.url:http://auth-service:8081}")
public interface AuthClient {

    @PostMapping("/api/auth/admin/create-user")
    ResponseEntity<Map<String, Object>> createUser(@RequestBody Map<String, String> userData);

    @DeleteMapping("/api/auth/users/{id}")
    ResponseEntity<Void> deleteUser(@PathVariable("id") Long id);
}
