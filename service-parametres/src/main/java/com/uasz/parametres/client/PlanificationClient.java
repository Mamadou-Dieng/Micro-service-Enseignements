package com.uasz.parametres.client;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.PathVariable;

@FeignClient(name = "service-planification-suivi", url = "${application.config.planification-url:http://localhost:8084}")
public interface PlanificationClient {

    @DeleteMapping("/api/planification/seances/groupe/{groupeId}")
    void deleteSeancesByGroupe(@PathVariable("groupeId") Long groupeId);
}
