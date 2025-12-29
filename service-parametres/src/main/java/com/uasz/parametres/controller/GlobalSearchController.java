package com.uasz.parametres.controller;

import com.uasz.parametres.service.GlobalSearchService;
import com.uasz.parametres.util.SearchResultDTO;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/parametres/search")
@RequiredArgsConstructor
@Tag(name = "Global Search", description = "API de recherche globale sur tout l'écosystème")
public class GlobalSearchController {

    private final GlobalSearchService globalSearchService;

    @GetMapping
    public ResponseEntity<List<SearchResultDTO>> globalSearch(@RequestParam String q) {
        return ResponseEntity.ok(globalSearchService.search(q));
    }
}
