package com.resolveiq.backend.controller;

import com.resolveiq.backend.dto.TicketCreateRequest;
import com.resolveiq.backend.dto.TicketResponse;
import com.resolveiq.backend.dto.TicketStatusUpdateRequest;
import com.resolveiq.backend.dto.TicketUpdateRequest;
import com.resolveiq.backend.entity.Role;
import com.resolveiq.backend.entity.TicketCategory;
import com.resolveiq.backend.entity.TicketPriority;
import com.resolveiq.backend.entity.TicketStatus;
import com.resolveiq.backend.security.UserPrincipal;
import com.resolveiq.backend.service.TicketService;
import jakarta.validation.Valid;
import java.net.URI;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/tickets")
public class TicketController {

    private final TicketService ticketService;

    public TicketController(TicketService ticketService) {
        this.ticketService = ticketService;
    }

    @PostMapping
    public ResponseEntity<TicketResponse> create(
            @Valid @RequestBody TicketCreateRequest request,
            @AuthenticationPrincipal UserPrincipal currentUser) {
        TicketResponse ticket = ticketService.createTicket(request, currentUser);
        return ResponseEntity.created(URI.create("/api/tickets/" + ticket.id())).body(ticket);
    }

    @GetMapping
    public List<TicketResponse> getAll(
            @RequestParam(required = false) TicketStatus status,
            @RequestParam(required = false) TicketPriority priority,
            @RequestParam(required = false) TicketCategory category,
            @RequestParam(required = false) String search,
            @AuthenticationPrincipal UserPrincipal currentUser) {
        if (currentUser.getRole() == Role.EMPLOYEE) {
            return ticketService.getTicketsByEmployee(currentUser.getId(), currentUser);
        }
        return ticketService.getAllTickets(status, priority, category, search);
    }

    @GetMapping("/{id}")
    public TicketResponse getById(
            @PathVariable Long id,
            @AuthenticationPrincipal UserPrincipal currentUser) {
        return ticketService.getTicketById(id, currentUser);
    }

    @GetMapping("/employee/{employeeId}")
    public List<TicketResponse> getByEmployee(
            @PathVariable Long employeeId,
            @AuthenticationPrincipal UserPrincipal currentUser) {
        return ticketService.getTicketsByEmployee(employeeId, currentUser);
    }

    @PutMapping("/{id}")
    public TicketResponse update(
            @PathVariable Long id,
            @Valid @RequestBody TicketUpdateRequest request,
            @AuthenticationPrincipal UserPrincipal currentUser) {
        return ticketService.updateTicket(id, request, currentUser);
    }

    @PatchMapping("/{id}/status")
    public TicketResponse updateStatus(
            @PathVariable Long id,
            @Valid @RequestBody TicketStatusUpdateRequest request,
            @AuthenticationPrincipal UserPrincipal currentUser) {
        return ticketService.updateTicketStatus(id, request, currentUser);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(
            @PathVariable Long id,
            @AuthenticationPrincipal UserPrincipal currentUser) {
        ticketService.deleteTicket(id, currentUser);
    }
}
