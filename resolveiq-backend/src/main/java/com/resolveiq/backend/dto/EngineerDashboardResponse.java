package com.resolveiq.backend.dto;

import java.util.List;

public record EngineerDashboardResponse(
        long totalTickets,
        long openTickets,
        long pendingTickets,
        long inProgressTickets,
        long resolvedTickets,
        List<TicketResponse> recentTickets,
        List<TicketResponse> tickets
) {
}
