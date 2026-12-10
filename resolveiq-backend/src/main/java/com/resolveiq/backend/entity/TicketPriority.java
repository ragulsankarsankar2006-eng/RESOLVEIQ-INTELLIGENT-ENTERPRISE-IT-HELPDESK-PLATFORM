package com.resolveiq.backend.entity;

import com.fasterxml.jackson.annotation.JsonCreator;

/**
 * Ticket urgency levels.
 */
public enum TicketPriority {
    LOW,
    MEDIUM,
    HIGH,
    CRITICAL;

    @JsonCreator
    public static TicketPriority fromValue(String value) {
        if (value == null || value.isBlank()) {
            return null;
        }
        return TicketPriority.valueOf(value.trim().toUpperCase());
    }
}
