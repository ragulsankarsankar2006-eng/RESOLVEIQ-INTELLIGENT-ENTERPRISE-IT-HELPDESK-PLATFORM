package com.resolveiq.backend.service;

import com.resolveiq.backend.dto.AdminDashboardResponse;
import com.resolveiq.backend.dto.EmployeeDashboardResponse;
import com.resolveiq.backend.dto.EngineerDashboardResponse;
import com.resolveiq.backend.dto.TicketResponse;
import com.resolveiq.backend.entity.Role;
import com.resolveiq.backend.entity.TicketPriority;
import com.resolveiq.backend.entity.TicketStatus;
import com.resolveiq.backend.exception.ResourceNotFoundException;
import com.resolveiq.backend.repository.EmployeeRepository;
import com.resolveiq.backend.repository.TicketRepository;
import com.resolveiq.backend.security.UserPrincipal;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class DashboardService {

    private final EmployeeRepository employeeRepository;
    private final TicketRepository ticketRepository;

    public DashboardService(EmployeeRepository employeeRepository, TicketRepository ticketRepository) {
        this.employeeRepository = employeeRepository;
        this.ticketRepository = ticketRepository;
    }

    @Transactional(readOnly = true)
    public AdminDashboardResponse getAdminDashboard() {
        long totalEmployees = employeeRepository.count();
        long totalTickets = ticketRepository.count();
        long openTickets = ticketRepository.countByStatus(TicketStatus.OPEN);
        long inProgressTickets = ticketRepository.countByStatus(TicketStatus.IN_PROGRESS);
        long resolvedTickets = ticketRepository.countByStatus(TicketStatus.RESOLVED);

        Map<String, Long> statusBreakdown = new LinkedHashMap<>();
        statusBreakdown.put(TicketStatus.OPEN.name(), openTickets);
        statusBreakdown.put(TicketStatus.IN_PROGRESS.name(), inProgressTickets);
        statusBreakdown.put(TicketStatus.RESOLVED.name(), resolvedTickets);

        Map<String, Long> priorityBreakdown = new LinkedHashMap<>();
        for (TicketPriority priority : TicketPriority.values()) {
            priorityBreakdown.put(priority.name(), ticketRepository.countByPriority(priority));
        }

        List<TicketResponse> recentTickets = ticketRepository.findTop5ByOrderByCreatedAtDesc().stream()
                .map(TicketResponse::from)
                .toList();

        return new AdminDashboardResponse(
                totalEmployees,
                totalTickets,
                openTickets,
                inProgressTickets,
                resolvedTickets,
                statusBreakdown,
                priorityBreakdown,
                recentTickets
        );
    }

    @Transactional(readOnly = true)
    public EmployeeDashboardResponse getEmployeeDashboard(Long employeeId, UserPrincipal currentUser) {
        if (currentUser.getRole() == Role.EMPLOYEE && !employeeId.equals(currentUser.getId())) {
            throw new AccessDeniedException("Employees can only view their own dashboard");
        }
        if (!employeeRepository.existsById(employeeId)) {
            throw new ResourceNotFoundException("Employee not found with id: " + employeeId);
        }

        long totalTickets = ticketRepository.countByEmployeeId(employeeId);
        long openTickets = ticketRepository.countByEmployeeIdAndStatus(employeeId, TicketStatus.OPEN);
        long inProgressTickets = ticketRepository.countByEmployeeIdAndStatus(employeeId, TicketStatus.IN_PROGRESS);
        long resolvedTickets = ticketRepository.countByEmployeeIdAndStatus(employeeId, TicketStatus.RESOLVED);

        List<TicketResponse> recentTickets = ticketRepository.findTop5ByEmployeeIdOrderByCreatedAtDesc(employeeId).stream()
                .map(TicketResponse::from)
                .toList();

        return new EmployeeDashboardResponse(
                totalTickets,
                openTickets,
                inProgressTickets,
                resolvedTickets,
                recentTickets
        );
    }

    @Transactional(readOnly = true)
    public EngineerDashboardResponse getEngineerDashboard() {
        long totalTickets = ticketRepository.count();
        long openTickets = ticketRepository.countByStatus(TicketStatus.OPEN);
        long inProgressTickets = ticketRepository.countByStatus(TicketStatus.IN_PROGRESS);
        long resolvedTickets = ticketRepository.countByStatus(TicketStatus.RESOLVED);

        List<TicketResponse> allTickets = ticketRepository.findAllByOrderByCreatedAtDesc().stream()
                .map(TicketResponse::from)
                .toList();
        List<TicketResponse> recentTickets = allTickets.stream().limit(5).toList();

        return new EngineerDashboardResponse(
                totalTickets,
                openTickets,
                openTickets,
                inProgressTickets,
                resolvedTickets,
                recentTickets,
                allTickets
        );
    }
}
