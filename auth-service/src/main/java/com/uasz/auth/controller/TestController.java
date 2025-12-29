package com.uasz.auth.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class TestController {
    @GetMapping("/api/auth/test-public")
    public String test() {
        return "Auth Service is reachable and public!";
    }
}
