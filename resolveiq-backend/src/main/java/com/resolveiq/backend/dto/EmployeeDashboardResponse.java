package com.resolveiq.backend.dto;

import java.util.List;

public record EmployeeDashboardResponse(
        long totalTickets,
        long openTickets,
        long inProgressTickets,
        long resolvedTickets,
        List<TicketResponse> recentTickets
) {
}
