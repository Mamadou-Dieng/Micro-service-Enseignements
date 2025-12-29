package com.uasz.notifications.controller;

import com.uasz.notifications.service.MainService;
import org.springframework.web.bind.annotation.*;
import lombok.RequiredArgsConstructor;
import io.swagger.v3.oas.annotations.tags.Tag;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
@Tag(name = "service-notifications", description = "API service-notifications")
public class MainController {
    
    private final MainService mainService;
    
    // REST endpoints will be added here
}
