package com.resolveiq.backend.dto;

import com.resolveiq.backend.entity.Ticket;
import com.resolveiq.backend.entity.TicketCategory;
import com.resolveiq.backend.entity.TicketPriority;
import com.resolveiq.backend.entity.TicketStatus;
import java.time.LocalDateTime;

public record TicketResponse(
        Long id,
        String title,
        String description,
        TicketCategory category,
        TicketPriority priority,
        TicketStatus status,
        LocalDateTime createdAt,
        EmployeeResponse employee,
        EmployeeResponse assignedEngineer,
        String resolutionComment
) {
    public static TicketResponse from(Ticket ticket) {
        return new TicketResponse(
                ticket.getId(),
                ticket.getTitle(),
                ticket.getDescription(),
                ticket.getCategory(),
                ticket.getPriority(),
                ticket.getStatus(),
                ticket.getCreatedAt(),
                EmployeeResponse.from(ticket.getEmployee()),
                EmployeeResponse.from(ticket.getAssignedEngineer()),
                ticket.getResolutionComment()
        );
    }
}
