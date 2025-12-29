package com.uasz.gestionpedagogique.client;

import com.uasz.gestionpedagogique.dto.EnseignantDTO;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

@FeignClient(name = "service-enseignants", path = "/api/enseignants")
public interface EnseignantClient {

    @GetMapping("/{id}")
    EnseignantDTO getEnseignantById(@PathVariable("id") Long id);
}
