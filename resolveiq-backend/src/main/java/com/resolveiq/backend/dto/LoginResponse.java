package com.resolveiq.backend.dto;

public record LoginResponse(
        String token,
        String tokenType,
        EmployeeResponse user
) {
}
