package com.uasz.parametres.client;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;
import java.util.List;
import java.util.Map;

@FeignClient(name = "service-enseignants")
public interface EnseignantClient {
    @GetMapping("/api/enseignants/recherche")
    List<Map<String, Object>> searchEnseignants(@RequestParam("q") String q);
}
