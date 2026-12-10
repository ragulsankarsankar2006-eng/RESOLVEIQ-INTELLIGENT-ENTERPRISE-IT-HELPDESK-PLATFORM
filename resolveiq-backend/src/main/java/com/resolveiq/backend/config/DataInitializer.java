package com.resolveiq.backend.config;

import com.resolveiq.backend.entity.Employee;
import com.resolveiq.backend.entity.Role;
import com.resolveiq.backend.entity.Ticket;
import com.resolveiq.backend.entity.TicketCategory;
import com.resolveiq.backend.entity.TicketPriority;
import com.resolveiq.backend.entity.TicketStatus;
import com.resolveiq.backend.repository.EmployeeRepository;
import com.resolveiq.backend.repository.TicketRepository;
import java.util.List;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

/**
 * Seeds safe demo accounts and sample tickets when the database is empty.
 */
@Component
public class DataInitializer implements CommandLineRunner {

    private final EmployeeRepository employeeRepository;
    private final TicketRepository ticketRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${app.admin.bootstrap-password:}")
    private String adminBootstrapPassword;

    public DataInitializer(
            EmployeeRepository employeeRepository,
            TicketRepository ticketRepository,
            PasswordEncoder passwordEncoder) {
        this.employeeRepository = employeeRepository;
        this.ticketRepository = ticketRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    @Transactional
    public void run(String... args) {
        if (employeeRepository.count() > 0) {
            // Optional operator-controlled recovery for the built-in admin account.
            if (adminBootstrapPassword != null && !adminBootstrapPassword.isBlank()) {
                Employee admin = employeeRepository.findByEmailIgnoreCase("admin@resolveiq.com")
                        .orElseGet(() -> new Employee(
                                "ResolveIQ Admin",
                                "admin@resolveiq.com",
                                passwordEncoder.encode(adminBootstrapPassword),
                                Role.ADMIN,
                                "IT Administration"));
                admin.setPassword(passwordEncoder.encode(adminBootstrapPassword));
                employeeRepository.save(admin);
            }
            return;
        }

        Employee admin = employeeRepository.save(new Employee(
                "Alex Morgan",
                "admin@resolveiq.com",
                passwordEncoder.encode(adminBootstrapPassword == null || adminBootstrapPassword.isBlank()
                        ? "Admin@123" : adminBootstrapPassword),
                Role.ADMIN,
                "IT Administration"
        ));

        Employee engineer = employeeRepository.save(new Employee(
                "Priya Nair",
                "engineer@resolveiq.com",
                passwordEncoder.encode("Engineer@123"),
                Role.ENGINEER,
                "IT Support"
        ));

        Employee networkEngineer = employeeRepository.save(new Employee(
                "Marcus Chen",
                "marcus.chen@resolveiq.com",
                passwordEncoder.encode("Engineer@123"),
                Role.ENGINEER,
                "Network Operations"
        ));

        Employee employee = employeeRepository.save(new Employee(
                "Jordan Lee",
                "employee@resolveiq.com",
                passwordEncoder.encode("Employee@123"),
                Role.EMPLOYEE,
                "Finance"
        ));

        if (ticketRepository.count() > 0) {
            return;
        }

        Ticket t1 = new Ticket();
        t1.setTitle("VPN disconnects intermittently on remote Wi-Fi");
        t1.setDescription("Corporate VPN drops every 15 minutes when working from home on macOS.");
        t1.setCategory(TicketCategory.NETWORK);
        t1.setPriority(TicketPriority.HIGH);
        t1.setStatus(TicketStatus.OPEN);
        t1.setEmployee(employee);

        Ticket t2 = new Ticket();
        t2.setTitle("Outlook desktop client fails to sync shared mailbox");
        t2.setDescription("Finance invoices mailbox shows 'Disconnected' since Monday morning.");
        t2.setCategory(TicketCategory.EMAIL);
        t2.setPriority(TicketPriority.MEDIUM);
        t2.setStatus(TicketStatus.IN_PROGRESS);
        t2.setEmployee(employee);
        t2.setAssignedEngineer(engineer);
        t2.setResolutionComment("Refreshing OAuth token and rebuilding local OST profile.");

        Ticket t3 = new Ticket();
        t3.setTitle("Monitor flickering over USB-C docking station");
        t3.setDescription("External 27-inch display flickers when connected to ThinkPad dock.");
        t3.setCategory(TicketCategory.HARDWARE);
        t3.setPriority(TicketPriority.LOW);
        t3.setStatus(TicketStatus.RESOLVED);
        t3.setEmployee(employee);
        t3.setAssignedEngineer(engineer);
        t3.setResolutionComment("Updated Thunderbolt dock firmware and replaced faulty DisplayPort cable.");

        Ticket t4 = new Ticket();
        t4.setTitle("ERP license activation prompt on workstation");
        t4.setDescription("SAP client asks for license server key after latest OS security patch.");
        t4.setCategory(TicketCategory.SOFTWARE);
        t4.setPriority(TicketPriority.CRITICAL);
        t4.setStatus(TicketStatus.OPEN);
        t4.setEmployee(admin);
        t4.setAssignedEngineer(networkEngineer);

        ticketRepository.saveAll(List.of(t1, t2, t3, t4));
    }
}
