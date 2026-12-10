package com.resolveiq.backend.controller;

import com.resolveiq.backend.dto.EmployeeResponse;
import com.resolveiq.backend.dto.LoginRequest;
import com.resolveiq.backend.dto.LoginResponse;
import com.resolveiq.backend.security.UserPrincipal;
import com.resolveiq.backend.service.AuthService;
import jakarta.validation.Valid;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/login")
    public LoginResponse login(@Valid @RequestBody LoginRequest request) {
        return authService.login(request);
    }

    @GetMapping("/me")
    public EmployeeResponse currentUser(@AuthenticationPrincipal UserPrincipal currentUser) {
        return authService.getCurrentUser(currentUser);
    }
}
