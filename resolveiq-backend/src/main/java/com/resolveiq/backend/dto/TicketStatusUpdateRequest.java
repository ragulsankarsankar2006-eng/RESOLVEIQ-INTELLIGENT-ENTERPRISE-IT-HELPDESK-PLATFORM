package com.resolveiq.backend.dto;

import com.resolveiq.backend.entity.TicketPriority;
import com.resolveiq.backend.entity.TicketStatus;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record TicketStatusUpdateRequest(
        @NotNull(message = "Status is required")
        TicketStatus status,

        TicketPriority priority,

        Long assignedEngineerId,

        Boolean clearAssignedEngineer,

        @Size(max = 2000, message = "Resolution comment must be at most 2000 characters")
        String resolutionComment
) {
}
