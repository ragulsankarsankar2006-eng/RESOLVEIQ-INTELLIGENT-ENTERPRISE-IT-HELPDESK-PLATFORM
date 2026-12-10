package com.resolveiq.backend.service;

import com.resolveiq.backend.dto.TicketCreateRequest;
import com.resolveiq.backend.dto.TicketResponse;
import com.resolveiq.backend.dto.TicketStatusUpdateRequest;
import com.resolveiq.backend.dto.TicketUpdateRequest;
import com.resolveiq.backend.entity.Employee;
import com.resolveiq.backend.entity.Role;
import com.resolveiq.backend.entity.Ticket;
import com.resolveiq.backend.entity.TicketCategory;
import com.resolveiq.backend.entity.TicketPriority;
import com.resolveiq.backend.entity.TicketStatus;
import com.resolveiq.backend.exception.BadRequestException;
import com.resolveiq.backend.exception.BusinessConflictException;
import com.resolveiq.backend.exception.ResourceNotFoundException;
import com.resolveiq.backend.repository.EmployeeRepository;
import com.resolveiq.backend.repository.TicketRepository;
import com.resolveiq.backend.security.UserPrincipal;
import java.util.List;
import java.util.Locale;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class TicketService {

    private final TicketRepository ticketRepository;
    private final EmployeeRepository employeeRepository;

    public TicketService(TicketRepository ticketRepository, EmployeeRepository employeeRepository) {
        this.ticketRepository = ticketRepository;
        this.employeeRepository = employeeRepository;
    }

    @Transactional
    public TicketResponse createTicket(TicketCreateRequest request, UserPrincipal currentUser) {
        Long targetEmployeeId = request.employeeId() != null ? request.employeeId() : currentUser.getId();
        if (currentUser.getRole() == Role.EMPLOYEE && !targetEmployeeId.equals(currentUser.getId())) {
            throw new AccessDeniedException("Employees can only create tickets for themselves");
        }

        Employee owner = employeeRepository.findById(targetEmployeeId)
                .orElseThrow(() -> new ResourceNotFoundException("Employee not found with id: " + targetEmployeeId));

        Ticket ticket = new Ticket();
        ticket.setTitle(request.title().trim());
        ticket.setDescription(request.description().trim());
        ticket.setCategory(request.category());
        ticket.setPriority(request.priority() != null ? request.priority() : TicketPriority.MEDIUM);
        ticket.setStatus(TicketStatus.OPEN);
        ticket.setEmployee(owner);

        Ticket saved = ticketRepository.save(ticket);
        return TicketResponse.from(findTicketWithDetails(saved.getId()));
    }

    @Transactional(readOnly = true)
    public List<TicketResponse> getAllTickets(
            TicketStatus status,
            TicketPriority priority,
            TicketCategory category,
            String search) {
        String query = search != null ? search.trim().toLowerCase(Locale.ROOT) : "";
        return ticketRepository.findAllByOrderByCreatedAtDesc().stream()
                .filter(t -> status == null || t.getStatus() == status)
                .filter(t -> priority == null || t.getPriority() == priority)
                .filter(t -> category == null || t.getCategory() == category)
                .filter(t -> query.isEmpty() || matchesSearch(t, query))
                .map(TicketResponse::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public TicketResponse getTicketById(Long id, UserPrincipal currentUser) {
        Ticket ticket = findTicketWithDetails(id);
        if (currentUser.getRole() == Role.EMPLOYEE
                && !ticket.getEmployee().getId().equals(currentUser.getId())) {
            throw new AccessDeniedException("You do not have permission to view this ticket");
        }
        return TicketResponse.from(ticket);
    }

    @Transactional(readOnly = true)
    public List<TicketResponse> getTicketsByEmployee(Long employeeId, UserPrincipal currentUser) {
        if (currentUser.getRole() == Role.EMPLOYEE && !employeeId.equals(currentUser.getId())) {
            throw new AccessDeniedException("You can only view your own tickets");
        }
        if (!employeeRepository.existsById(employeeId)) {
            throw new ResourceNotFoundException("Employee not found with id: " + employeeId);
        }
        return ticketRepository.findByEmployeeIdOrderByCreatedAtDesc(employeeId).stream()
                .map(TicketResponse::from)
                .toList();
    }

    @Transactional
    public TicketResponse updateTicket(Long id, TicketUpdateRequest request, UserPrincipal currentUser) {
        Ticket ticket = findTicketWithDetails(id);

        if (currentUser.getRole() == Role.EMPLOYEE) {
            if (!ticket.getEmployee().getId().equals(currentUser.getId())) {
                throw new AccessDeniedException("You do not have permission to update this ticket");
            }
            if (ticket.getStatus() != TicketStatus.OPEN) {
                throw new BusinessConflictException("Only OPEN tickets can be edited by the requester");
            }
            if (request.status() != null && request.status() != ticket.getStatus()) {
                throw new AccessDeniedException("Employees cannot change ticket status");
            }
            if (request.assignedEngineerId() != null || request.resolutionComment() != null) {
                throw new AccessDeniedException("Employees cannot assign engineers or add resolution comments");
            }
        }

        ticket.setTitle(request.title().trim());
        ticket.setDescription(request.description().trim());
        ticket.setCategory(request.category());
        ticket.setPriority(request.priority());

        if (currentUser.getRole() != Role.EMPLOYEE) {
            if (request.status() != null) {
                ticket.setStatus(request.status());
            }
            if (request.assignedEngineerId() != null) {
                ticket.setAssignedEngineer(resolveEngineer(request.assignedEngineerId()));
            } else {
                ticket.setAssignedEngineer(null);
            }
            if (request.resolutionComment() != null) {
                ticket.setResolutionComment(normalizeOptionalText(request.resolutionComment()));
            }
        }

        ticketRepository.save(ticket);
        return TicketResponse.from(findTicketWithDetails(ticket.getId()));
    }

    @Transactional
    public TicketResponse updateTicketStatus(Long id, TicketStatusUpdateRequest request, UserPrincipal currentUser) {
        if (currentUser.getRole() == Role.EMPLOYEE) {
            throw new AccessDeniedException("Only engineers or administrators can update ticket status");
        }

        Ticket ticket = findTicketWithDetails(id);
        ticket.setStatus(request.status());

        if (request.priority() != null) {
            ticket.setPriority(request.priority());
        }

        if (Boolean.TRUE.equals(request.clearAssignedEngineer())) {
            ticket.setAssignedEngineer(null);
        } else if (request.assignedEngineerId() != null) {
            ticket.setAssignedEngineer(resolveEngineer(request.assignedEngineerId()));
        }

        if (request.resolutionComment() != null) {
            ticket.setResolutionComment(normalizeOptionalText(request.resolutionComment()));
        }

        ticketRepository.save(ticket);
        return TicketResponse.from(findTicketWithDetails(ticket.getId()));
    }

    @Transactional
    public void deleteTicket(Long id, UserPrincipal currentUser) {
        Ticket ticket = findTicketWithDetails(id);
        if (currentUser.getRole() == Role.EMPLOYEE) {
            if (!ticket.getEmployee().getId().equals(currentUser.getId())) {
                throw new AccessDeniedException("You do not have permission to delete this ticket");
            }
            if (ticket.getStatus() != TicketStatus.OPEN) {
                throw new BusinessConflictException("Only OPEN tickets can be deleted by the requester");
            }
        } else if (currentUser.getRole() != Role.ADMIN) {
            throw new AccessDeniedException("Only administrators can delete managed tickets");
        }
        ticketRepository.delete(ticket);
    }

    private Ticket findTicketWithDetails(Long id) {
        return ticketRepository.findWithDetailsById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Ticket not found with id: " + id));
    }

    private Employee resolveEngineer(Long engineerId) {
        Employee engineer = employeeRepository.findById(engineerId)
                .orElseThrow(() -> new ResourceNotFoundException("Engineer not found with id: " + engineerId));
        if (engineer.getRole() != Role.ENGINEER && engineer.getRole() != Role.ADMIN) {
            throw new BadRequestException("Assigned user must have ENGINEER or ADMIN role");
        }
        return engineer;
    }

    private boolean matchesSearch(Ticket ticket, String query) {
        if (String.valueOf(ticket.getId()).equals(query)) {
            return true;
        }
        if (ticket.getTitle() != null && ticket.getTitle().toLowerCase(Locale.ROOT).contains(query)) {
            return true;
        }
        if (ticket.getDescription() != null && ticket.getDescription().toLowerCase(Locale.ROOT).contains(query)) {
            return true;
        }
        if (ticket.getEmployee() != null && ticket.getEmployee().getName().toLowerCase(Locale.ROOT).contains(query)) {
            return true;
        }
        return ticket.getAssignedEngineer() != null
                && ticket.getAssignedEngineer().getName().toLowerCase(Locale.ROOT).contains(query);
    }

    private String normalizeOptionalText(String text) {
        if (text == null) {
            return null;
        }
        String trimmed = text.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }
}
