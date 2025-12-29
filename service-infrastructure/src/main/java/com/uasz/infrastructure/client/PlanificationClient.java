package com.uasz.infrastructure.client;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

@FeignClient(name = "service-planification-suivi", path = "/api")
public interface PlanificationClient {

    @GetMapping("/planification/seances/count-by-salle/{salleId}")
    long countSeancesBySalle(@PathVariable("salleId") Long salleId);
}
