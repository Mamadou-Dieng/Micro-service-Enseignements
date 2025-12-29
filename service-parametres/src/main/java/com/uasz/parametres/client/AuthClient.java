package com.uasz.parametres.client;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import java.util.Map;

@FeignClient(name = "auth-service", url = "${auth.service.url:http://auth-service:8081}")
public interface AuthClient {

    @PostMapping("/api/auth/admin/create-user")
    ResponseEntity<Map<String, Object>> createUser(@RequestBody Map<String, String> userData);
}
