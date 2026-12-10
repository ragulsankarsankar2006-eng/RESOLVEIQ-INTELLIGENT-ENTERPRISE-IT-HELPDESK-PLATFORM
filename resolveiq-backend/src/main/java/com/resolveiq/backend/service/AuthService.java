package com.resolveiq.backend.service;

import com.resolveiq.backend.dto.EmployeeResponse;
import com.resolveiq.backend.dto.LoginRequest;
import com.resolveiq.backend.dto.LoginResponse;
import com.resolveiq.backend.entity.Employee;
import com.resolveiq.backend.exception.ResourceNotFoundException;
import com.resolveiq.backend.repository.EmployeeRepository;
import com.resolveiq.backend.security.JwtService;
import com.resolveiq.backend.security.UserPrincipal;
import java.util.Locale;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;

@Service
public class AuthService {

    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;
    private final EmployeeRepository employeeRepository;

    public AuthService(
            AuthenticationManager authenticationManager,
            JwtService jwtService,
            EmployeeRepository employeeRepository) {
        this.authenticationManager = authenticationManager;
        this.jwtService = jwtService;
        this.employeeRepository = employeeRepository;
    }

    public LoginResponse login(LoginRequest request) {
        String normalizedEmail = request.email().trim().toLowerCase(Locale.ROOT);
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(normalizedEmail, request.password())
        );

        UserPrincipal principal = (UserPrincipal) authentication.getPrincipal();
        String token = jwtService.generateToken(principal);
        EmployeeResponse user = new EmployeeResponse(
                principal.getId(),
                principal.getName(),
                principal.getEmail(),
                principal.getRole(),
                principal.getDepartment()
        );
        return new LoginResponse(token, "Bearer", user);
    }

    public EmployeeResponse getCurrentUser(UserPrincipal principal) {
        Employee employee = employeeRepository.findById(principal.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Employee not found with id: " + principal.getId()));
        return EmployeeResponse.from(employee);
    }
}
