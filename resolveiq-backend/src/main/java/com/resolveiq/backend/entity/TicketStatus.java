package com.resolveiq.backend.entity;

import com.fasterxml.jackson.annotation.JsonCreator;

/**
 * Ticket workflow statuses.
 */
public enum TicketStatus {
    OPEN,
    IN_PROGRESS,
    RESOLVED;

    @JsonCreator
    public static TicketStatus fromValue(String value) {
        if (value == null || value.isBlank()) {
            return null;
        }
        return TicketStatus.valueOf(value.trim().toUpperCase());
    }
}
