package com.resolveiq.backend.controller;

import com.resolveiq.backend.dto.EmployeeCreateRequest;
import com.resolveiq.backend.dto.EmployeeResponse;
import com.resolveiq.backend.dto.EmployeeUpdateRequest;
import com.resolveiq.backend.entity.Role;
import com.resolveiq.backend.security.UserPrincipal;
import com.resolveiq.backend.service.EmployeeService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/employees")
public class EmployeeController {

    private final EmployeeService employeeService;

    public EmployeeController(EmployeeService employeeService) {
        this.employeeService = employeeService;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public EmployeeResponse create(@Valid @RequestBody EmployeeCreateRequest request) {
        return employeeService.createEmployee(request);
    }

    @GetMapping
    public List<EmployeeResponse> getAll(@RequestParam(required = false) Role role) {
        return employeeService.getAllEmployees(role);
    }

    @GetMapping("/{id}")
    public EmployeeResponse getById(
            @PathVariable Long id,
            @AuthenticationPrincipal UserPrincipal currentUser) {
        return employeeService.getEmployeeById(id, currentUser);
    }

    @PutMapping("/{id}")
    public EmployeeResponse update(
            @PathVariable Long id,
            @Valid @RequestBody EmployeeUpdateRequest request) {
        return employeeService.updateEmployee(id, request);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(
            @PathVariable Long id,
            @AuthenticationPrincipal UserPrincipal currentUser) {
        employeeService.deleteEmployee(id, currentUser);
    }
}
