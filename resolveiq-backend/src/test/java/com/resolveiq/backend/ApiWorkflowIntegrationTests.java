package com.resolveiq.backend;

import static org.hamcrest.Matchers.greaterThanOrEqualTo;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

@SpringBootTest
@AutoConfigureMockMvc
class ApiWorkflowIntegrationTests {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    void authenticatedUsersCanCompleteTicketWorkflowAndAdminCanManageEmployees() throws Exception {
        mockMvc.perform(get("/api/tickets"))
                .andExpect(status().isUnauthorized());

        JsonNode employeeLogin = login("employee@resolveiq.com", "Employee@123");
        String employeeToken = employeeLogin.path("token").asText();
        long employeeId = employeeLogin.path("user").path("id").asLong();

        mockMvc.perform(get("/api/auth/me")
                        .header("Authorization", bearer(employeeToken)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(employeeId))
                .andExpect(jsonPath("$.role").value("EMPLOYEE"));

        MvcResult createdTicket = mockMvc.perform(post("/api/tickets")
                        .header("Authorization", bearer(employeeToken))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "title": "Workflow integration test ticket",
                                  "description": "Verify the complete support workflow through the REST API.",
                                  "category": "Hardware",
                                  "priority": "HIGH"
                                }
                                """))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.status").value("OPEN"))
                .andExpect(jsonPath("$.employee.id").value(employeeId))
                .andReturn();

        long ticketId = objectMapper.readTree(createdTicket.getResponse().getContentAsString())
                .path("id").asLong();

        mockMvc.perform(get("/api/tickets/employee/{employeeId}", employeeId)
                        .header("Authorization", bearer(employeeToken)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].id").value(ticketId));

        mockMvc.perform(patch("/api/tickets/{id}/status", ticketId)
                        .header("Authorization", bearer(employeeToken))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"status":"IN_PROGRESS"}
                                """))
                .andExpect(status().isForbidden());

        JsonNode engineerLogin = login("engineer@resolveiq.com", "Engineer@123");
        String engineerToken = engineerLogin.path("token").asText();

        mockMvc.perform(patch("/api/tickets/{id}/status", ticketId)
                        .header("Authorization", bearer(engineerToken))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "status": "IN_PROGRESS",
                                  "priority": "CRITICAL",
                                  "resolutionComment": "Investigating the reported device issue."
                                }
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("IN_PROGRESS"))
                .andExpect(jsonPath("$.priority").value("CRITICAL"));

        mockMvc.perform(patch("/api/tickets/{id}/status", ticketId)
                        .header("Authorization", bearer(engineerToken))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "status": "RESOLVED",
                                  "resolutionComment": "Replaced the faulty docking station cable."
                                }
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("RESOLVED"))
                .andExpect(jsonPath("$.resolutionComment")
                        .value("Replaced the faulty docking station cable."));

        mockMvc.perform(get("/api/dashboard/employee/{employeeId}", employeeId)
                        .header("Authorization", bearer(employeeToken)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalTickets", greaterThanOrEqualTo(1)))
                .andExpect(jsonPath("$.resolvedTickets", greaterThanOrEqualTo(1)));

        mockMvc.perform(get("/api/dashboard/engineer")
                        .header("Authorization", bearer(engineerToken)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.tickets[0].id").exists());

        mockMvc.perform(get("/api/dashboard/admin")
                        .header("Authorization", bearer(employeeToken)))
                .andExpect(status().isForbidden());

        JsonNode adminLogin = login("admin@resolveiq.com", "Admin@123");
        String adminToken = adminLogin.path("token").asText();

        mockMvc.perform(get("/api/dashboard/admin")
                        .header("Authorization", bearer(adminToken)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalEmployees", greaterThanOrEqualTo(4)))
                .andExpect(jsonPath("$.totalTickets", greaterThanOrEqualTo(1)));

        MvcResult allTicketsResult = mockMvc.perform(get("/api/tickets")
                        .header("Authorization", bearer(adminToken)))
                .andExpect(status().isOk())
                .andReturn();
        JsonNode allTickets = objectMapper.readTree(allTicketsResult.getResponse().getContentAsString());
        long otherEmployeeTicketId = 0;
        for (JsonNode ticket : allTickets) {
            if (ticket.path("employee").path("id").asLong() != employeeId) {
                otherEmployeeTicketId = ticket.path("id").asLong();
                break;
            }
        }
        if (otherEmployeeTicketId == 0) {
            throw new AssertionError("Expected the seeded database to contain another employee's ticket");
        }
        mockMvc.perform(get("/api/tickets/{id}", otherEmployeeTicketId)
                        .header("Authorization", bearer(employeeToken)))
                .andExpect(status().isForbidden());

        String testEmail = "workflow-" + UUID.randomUUID() + "@resolveiq.test";
        MvcResult createdEmployee = mockMvc.perform(post("/api/employees")
                        .header("Authorization", bearer(adminToken))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new EmployeePayload(
                                "Workflow User",
                                testEmail,
                                "SecurePass123",
                                "EMPLOYEE",
                                "Quality Assurance"
                        ))))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.email").value(testEmail))
                .andReturn();

        long newEmployeeId = objectMapper.readTree(createdEmployee.getResponse().getContentAsString())
                .path("id").asLong();

        mockMvc.perform(put("/api/employees/{id}", newEmployeeId)
                        .header("Authorization", bearer(adminToken))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new EmployeePayload(
                                "Updated Workflow User",
                                testEmail,
                                "",
                                "EMPLOYEE",
                                "IT Operations"
                        ))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("Updated Workflow User"));

        mockMvc.perform(delete("/api/employees/{id}", newEmployeeId)
                        .header("Authorization", bearer(adminToken)))
                .andExpect(status().isNoContent());
    }

    private JsonNode login(String email, String password) throws Exception {
        MvcResult result = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new LoginPayload(email, password))))
                .andExpect(status().isOk())
                .andReturn();
        return objectMapper.readTree(result.getResponse().getContentAsString());
    }

    private String bearer(String token) {
        return "Bearer " + token;
    }

    private record LoginPayload(String email, String password) {
    }

    private record EmployeePayload(
            String name,
            String email,
            String password,
            String role,
            String department) {
    }
}
