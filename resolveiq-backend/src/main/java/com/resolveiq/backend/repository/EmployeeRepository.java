package com.resolveiq.backend.repository;

import com.resolveiq.backend.entity.Employee;
import com.resolveiq.backend.entity.Role;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface EmployeeRepository extends JpaRepository<Employee, Long> {

    Optional<Employee> findByEmailIgnoreCase(String email);

    boolean existsByEmailIgnoreCase(String email);

    boolean existsByEmailIgnoreCaseAndIdNot(String email, Long id);

    List<Employee> findByRoleOrderByNameAsc(Role role);

    List<Employee> findAllByOrderByIdAsc();
}
