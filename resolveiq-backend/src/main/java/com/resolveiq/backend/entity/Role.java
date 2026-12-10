package com.resolveiq.backend.entity;

import com.fasterxml.jackson.annotation.JsonCreator;

/**
 * Supported user roles in ResolveIQ helpdesk.
 */
public enum Role {
    EMPLOYEE,
    ENGINEER,
    ADMIN;

    @JsonCreator
    public static Role fromValue(String value) {
        if (value == null || value.isBlank()) {
            return null;
        }
        return Role.valueOf(value.trim().toUpperCase());
    }
}
