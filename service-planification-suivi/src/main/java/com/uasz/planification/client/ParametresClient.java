package com.uasz.planification.client;

import com.uasz.planification.dto.GroupeDTO;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

@FeignClient(name = "service-parametres")
public interface ParametresClient {

    @GetMapping("/api/parametres/groupes/{id}")
    GroupeDTO getGroupeById(@PathVariable("id") Long id);
}
