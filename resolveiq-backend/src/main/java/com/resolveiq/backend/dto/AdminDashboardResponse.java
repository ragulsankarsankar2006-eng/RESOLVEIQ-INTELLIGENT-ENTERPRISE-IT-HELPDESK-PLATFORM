package com.resolveiq.backend.dto;

import java.util.List;
import java.util.Map;

public record AdminDashboardResponse(
        long totalEmployees,
        long totalTickets,
        long openTickets,
        long inProgressTickets,
        long resolvedTickets,
        Map<String, Long> statusBreakdown,
        Map<String, Long> priorityBreakdown,
        List<TicketResponse> recentTickets
) {
}
