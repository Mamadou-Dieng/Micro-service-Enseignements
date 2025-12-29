package com.uasz.enseignants.client;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import java.util.Map;

@FeignClient(name = "service-notifications", url = "${notifications.service.url:http://service-notifications:8087}")
public interface NotificationClient {

    @PostMapping("/api/notifications/send-email")
    ResponseEntity<Void> sendEmail(@RequestBody Map<String, String> emailData);
}
