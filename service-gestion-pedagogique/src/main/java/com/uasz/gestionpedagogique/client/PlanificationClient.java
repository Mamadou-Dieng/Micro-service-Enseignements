package com.uasz.gestionpedagogique.client;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestParam;

@FeignClient(name = "service-planification-suivi", url = "${application.config.planification-url:http://localhost:8084}")
public interface PlanificationClient {

    @PutMapping("/api/planification/seances/auto-update-teacher")
    void autoUpdateTeacher(
            @RequestParam("ecId") Long ecId,
            @RequestParam("type") String type,
            @RequestParam("enseignantId") Long enseignantId);

    @org.springframework.web.bind.annotation.GetMapping("/api/planification/enseignements/for-repartition")
    java.util.List<com.uasz.gestionpedagogique.dto.EnseignementDTO> getEnseignementsForRepartition(
            @RequestParam("ecId") Long ecId,
            @RequestParam("type") String type);
}
