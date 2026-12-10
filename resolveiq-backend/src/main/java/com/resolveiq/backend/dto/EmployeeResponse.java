package com.resolveiq.backend.dto;

import com.resolveiq.backend.entity.Employee;
import com.resolveiq.backend.entity.Role;

public record EmployeeResponse(
        Long id,
        String name,
        String email,
        Role role,
        String department
) {
    public static EmployeeResponse from(Employee employee) {
        if (employee == null) {
            return null;
        }
        return new EmployeeResponse(
                employee.getId(),
                employee.getName(),
                employee.getEmail(),
                employee.getRole(),
                employee.getDepartment()
        );
    }
}
