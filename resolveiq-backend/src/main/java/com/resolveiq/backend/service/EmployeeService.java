package com.resolveiq.backend.service;

import com.resolveiq.backend.dto.EmployeeCreateRequest;
import com.resolveiq.backend.dto.EmployeeResponse;
import com.resolveiq.backend.dto.EmployeeUpdateRequest;
import com.resolveiq.backend.entity.Employee;
import com.resolveiq.backend.entity.Role;
import com.resolveiq.backend.entity.Ticket;
import com.resolveiq.backend.exception.BusinessConflictException;
import com.resolveiq.backend.exception.DuplicateResourceException;
import com.resolveiq.backend.exception.ResourceNotFoundException;
import com.resolveiq.backend.repository.EmployeeRepository;
import com.resolveiq.backend.repository.TicketRepository;
import com.resolveiq.backend.security.UserPrincipal;
import java.util.List;
import java.util.Locale;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class EmployeeService {

    private final EmployeeRepository employeeRepository;
    private final TicketRepository ticketRepository;
    private final PasswordEncoder passwordEncoder;

    public EmployeeService(
            EmployeeRepository employeeRepository,
            TicketRepository ticketRepository,
            PasswordEncoder passwordEncoder) {
        this.employeeRepository = employeeRepository;
        this.ticketRepository = ticketRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Transactional
    public EmployeeResponse createEmployee(EmployeeCreateRequest request) {
        String normalizedEmail = request.email().trim().toLowerCase(Locale.ROOT);
        if (employeeRepository.existsByEmailIgnoreCase(normalizedEmail)) {
            throw new DuplicateResourceException("An employee with email '" + normalizedEmail + "' already exists");
        }

        Employee employee = new Employee();
        employee.setName(request.name().trim());
        employee.setEmail(normalizedEmail);
        employee.setPassword(passwordEncoder.encode(request.password()));
        employee.setRole(request.role());
        employee.setDepartment(request.department().trim());

        Employee saved = employeeRepository.save(employee);
        return EmployeeResponse.from(saved);
    }

    @Transactional(readOnly = true)
    public List<EmployeeResponse> getAllEmployees(Role roleFilter) {
        List<Employee> employees = roleFilter != null
                ? employeeRepository.findByRoleOrderByNameAsc(roleFilter)
                : employeeRepository.findAllByOrderByIdAsc();
        return employees.stream().map(EmployeeResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public EmployeeResponse getEmployeeById(Long id, UserPrincipal currentUser) {
        if (currentUser != null
                && currentUser.getRole() == Role.EMPLOYEE
                && !id.equals(currentUser.getId())) {
            throw new AccessDeniedException("Employees can only view their own profile");
        }
        Employee employee = employeeRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Employee not found with id: " + id));
        return EmployeeResponse.from(employee);
    }

    @Transactional
    public EmployeeResponse updateEmployee(Long id, EmployeeUpdateRequest request) {
        Employee employee = employeeRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Employee not found with id: " + id));

        String normalizedEmail = request.email().trim().toLowerCase(Locale.ROOT);
        if (employeeRepository.existsByEmailIgnoreCaseAndIdNot(normalizedEmail, id)) {
            throw new DuplicateResourceException("An employee with email '" + normalizedEmail + "' already exists");
        }

        employee.setName(request.name().trim());
        employee.setEmail(normalizedEmail);
        employee.setRole(request.role());
        employee.setDepartment(request.department().trim());
        if (request.password() != null && !request.password().isBlank()) {
            employee.setPassword(passwordEncoder.encode(request.password()));
        }

        Employee saved = employeeRepository.save(employee);
        return EmployeeResponse.from(saved);
    }

    @Transactional
    public void deleteEmployee(Long id, UserPrincipal currentUser) {
        Employee employee = employeeRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Employee not found with id: " + id));

        if (currentUser != null && id.equals(currentUser.getId())) {
            throw new BusinessConflictException("You cannot delete your own active account");
        }

        if (ticketRepository.existsByEmployeeId(id)) {
            throw new BusinessConflictException(
                    "Cannot delete employee who has submitted tickets; reassign or remove tickets first");
        }

        List<Ticket> assignedTickets = ticketRepository.findByAssignedEngineerIdOrderByCreatedAtDesc(id);
        if (!assignedTickets.isEmpty()) {
            for (Ticket ticket : assignedTickets) {
                ticket.setAssignedEngineer(null);
            }
            ticketRepository.saveAll(assignedTickets);
        }

        employeeRepository.delete(employee);
    }
}
