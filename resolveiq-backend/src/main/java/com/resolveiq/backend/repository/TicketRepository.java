package com.resolveiq.backend.repository;

import com.resolveiq.backend.entity.Ticket;
import com.resolveiq.backend.entity.TicketPriority;
import com.resolveiq.backend.entity.TicketStatus;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

public interface TicketRepository extends JpaRepository<Ticket, Long> {

    @EntityGraph(attributePaths = {"employee", "assignedEngineer"})
    List<Ticket> findAllByOrderByCreatedAtDesc();

    @EntityGraph(attributePaths = {"employee", "assignedEngineer"})
    Optional<Ticket> findWithDetailsById(Long id);

    @EntityGraph(attributePaths = {"employee", "assignedEngineer"})
    List<Ticket> findByEmployeeIdOrderByCreatedAtDesc(Long employeeId);

    @EntityGraph(attributePaths = {"employee", "assignedEngineer"})
    List<Ticket> findByAssignedEngineerIdOrderByCreatedAtDesc(Long engineerId);

    @EntityGraph(attributePaths = {"employee", "assignedEngineer"})
    List<Ticket> findTop5ByOrderByCreatedAtDesc();

    @EntityGraph(attributePaths = {"employee", "assignedEngineer"})
    List<Ticket> findTop5ByEmployeeIdOrderByCreatedAtDesc(Long employeeId);

    long countByStatus(TicketStatus status);

    long countByPriority(TicketPriority priority);

    long countByEmployeeId(Long employeeId);

    long countByEmployeeIdAndStatus(Long employeeId, TicketStatus status);

    boolean existsByEmployeeId(Long employeeId);
}
