package com.uasz.parametres.client;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;
import java.util.List;
import java.util.Map;

@FeignClient(name = "service-infrastructure")
public interface InfrastructureClient {
    @GetMapping("/api/infrastructure/batiments/recherche")
    List<Map<String, Object>> searchBatiments(@RequestParam("q") String q);

    @GetMapping("/api/infrastructure/salles/recherche")
    List<Map<String, Object>> searchSalles(@RequestParam("q") String q);
}
