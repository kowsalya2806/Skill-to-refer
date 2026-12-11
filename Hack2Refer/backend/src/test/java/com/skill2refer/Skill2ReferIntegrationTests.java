package com.skill2refer;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.MethodOrderer;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.TestMethodOrder;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;

import static org.hamcrest.Matchers.*;
import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@TestMethodOrder(MethodOrderer.MethodName.class)
class Skill2ReferIntegrationTests {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    private String loginAndGetToken(String email, String password) throws Exception {
        MvcResult result = mockMvc.perform(post("/api/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(Map.of(
                    "email", email,
                    "password", password
                ))))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.token", not(blankOrNullString())))
            .andReturn();

        JsonNode root = objectMapper.readTree(result.getResponse().getContentAsString());
        return root.get("token").asText();
    }

    @Test
    void t01_seededDemoLoginAndSecurityBoundaries() throws Exception {
        // Unauthenticated requests must be rejected
        mockMvc.perform(get("/api/candidate/jobs"))
            .andExpect(status().isUnauthorized());
        mockMvc.perform(get("/api/admin/dashboard"))
            .andExpect(status().isUnauthorized());

        String candidateToken = loginAndGetToken("candidate@skill2refer.com", "password123");
        String referrerToken = loginAndGetToken("referrer@google.com", "password123");
        String adminToken = loginAndGetToken("admin@skill2refer.com", "admin123");

        // Role boundaries
        mockMvc.perform(get("/api/admin/dashboard")
                .header("Authorization", "Bearer " + candidateToken))
            .andExpect(status().isForbidden());

        mockMvc.perform(get("/api/referrer/jobs")
                .header("Authorization", "Bearer " + candidateToken))
            .andExpect(status().isForbidden());

        mockMvc.perform(get("/api/candidate/applications")
                .header("Authorization", "Bearer " + referrerToken))
            .andExpect(status().isForbidden());

        mockMvc.perform(get("/api/admin/dashboard")
                .header("Authorization", "Bearer " + adminToken))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.totalUsers", greaterThanOrEqualTo(4)))
            .andExpect(jsonPath("$.activeJobs", greaterThanOrEqualTo(4)));
    }

    @Test
    void t02_registrationForcesSafeRolesAndBlocksSelfAdmin() throws Exception {
        // Attempted admin self-registration must fail
        mockMvc.perform(post("/api/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(Map.of(
                    "name", "Hacker Admin",
                    "email", "hacker-admin@example.com",
                    "password", "Secret123!",
                    "role", "admin"
                ))))
            .andExpect(status().isForbidden());

        // Referrer registration must force Pending Verification regardless of payload
        mockMvc.perform(post("/api/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(Map.of(
                    "name", "Unverified Bob",
                    "email", "bob-referrer@example.com",
                    "password", "Secret123!",
                    "role", "referrer",
                    "referrerCategory", "company",
                    "company", "Meta",
                    "designation", "Staff Engineer"
                ))))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.user.role").value("referrer"))
            .andExpect(jsonPath("$.user.verificationStatus").value("Pending Verification"));
    }

    @Test
    void t03_unverifiedReferrerBlockedUntilAdminVerifies() throws Exception {
        String marcusToken = loginAndGetToken("marcus@talentpartners.io", "password123");
        String adminToken = loginAndGetToken("admin@skill2refer.com", "admin123");

        String jobPayload = objectMapper.writeValueAsString(Map.of(
            "title", "Principal Distributed Systems Architect",
            "company", "Stripe",
            "location", "Remote",
            "workplace", "Remote",
            "type", "Full-time",
            "experienceLevel", "Principal",
            "salary", "$220,000 - $260,000",
            "description", "Architect resilient global settlement pipelines.",
            "referralFee", 180,
            "openingsCount", 1
        ));

        // Unverified Marcus must be blocked from posting a job
        mockMvc.perform(post("/api/referrer/jobs")
                .header("Authorization", "Bearer " + marcusToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(jobPayload))
            .andExpect(status().isForbidden());

        // Find Marcus ID via admin endpoint
        MvcResult referrersRes = mockMvc.perform(get("/api/admin/referrers")
                .header("Authorization", "Bearer " + adminToken)
                .param("search", "marcus@talentpartners.io"))
            .andExpect(status().isOk())
            .andReturn();
        JsonNode referrers = objectMapper.readTree(referrersRes.getResponse().getContentAsString());
        long marcusId = referrers.get(0).get("id").asLong();

        // Admin verifies Marcus
        mockMvc.perform(patch("/api/admin/referrers/" + marcusId + "/verify")
                .header("Authorization", "Bearer " + adminToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(Map.of(
                    "status", "Approved",
                    "reason", "Partner agreement validated cleanly."
                ))))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.verificationStatus").value("Approved"));

        // Now Marcus CAN create a job!
        mockMvc.perform(post("/api/referrer/jobs")
                .header("Authorization", "Bearer " + marcusToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(jobPayload))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.company").value("Stripe"));

        // Verification log contains the admin action
        mockMvc.perform(get("/api/admin/referrers/logs")
                .header("Authorization", "Bearer " + adminToken))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$[0].action").value("Approved"));
    }

    @Test
    void t04_endToEndCandidateFlowWithAllSecurityAndBusinessGates() throws Exception {
        // 1. Register fresh candidate
        MvcResult regRes = mockMvc.perform(post("/api/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(Map.of(
                    "name", "Nora Test",
                    "email", "nora.test@example.com",
                    "password", "NoraPass123!",
                    "role", "candidate",
                    "title", "Senior React Engineer",
                    "skills", List.of("React", "TypeScript"),
                    "education", "B.Tech CS",
                    "experienceYears", 4
                ))))
            .andExpect(status().isCreated())
            .andReturn();
        String noraToken = objectMapper.readTree(regRes.getResponse().getContentAsString()).get("token").asText();
        String sarahToken = loginAndGetToken("referrer@google.com", "password123");
        String alexToken = loginAndGetToken("candidate@skill2refer.com", "password123");

        // 2. Upload file securely & verify unauthorized candidate cannot read Nora's file
        MockMultipartFile pdfFile = new MockMultipartFile(
            "file", "nora-cert.pdf", "application/pdf", "%PDF-1.4 fake pdf bytes".getBytes()
        );
        MvcResult uploadRes = mockMvc.perform(multipart("/api/files/upload")
                .file(pdfFile)
                .param("category", "CERTIFICATE")
                .header("Authorization", "Bearer " + noraToken))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.fileName").value("nora-cert.pdf"))
            .andReturn();
        long uploadedFileId = objectMapper.readTree(uploadRes.getResponse().getContentAsString()).get("id").asLong();

        mockMvc.perform(get("/api/files/" + uploadedFileId)
                .header("Authorization", "Bearer " + noraToken))
            .andExpect(status().isOk());

        mockMvc.perform(get("/api/files/" + uploadedFileId)
                .header("Authorization", "Bearer " + alexToken))
            .andExpect(status().isForbidden());

        // 3. Add certificate
        MvcResult certRes = mockMvc.perform(post("/api/candidate/certificates")
                .header("Authorization", "Bearer " + noraToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(Map.of(
                    "name", "Meta React Expert",
                    "issuer", "Coursera",
                    "issueDate", "2026-01-10",
                    "certificateId", "META-NORA-101",
                    "verificationUrl", "https://coursera.org/verify/META-NORA-101",
                    "fileId", uploadedFileId
                ))))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.status").value("Pending Verification"))
            .andReturn();
        long certId = objectMapper.readTree(certRes.getResponse().getContentAsString()).get("id").asLong();

        // 4. Find Sarah's Google job & apply (and check duplicate application blocked with 409)
        MvcResult jobsRes = mockMvc.perform(get("/api/candidate/jobs")
                .header("Authorization", "Bearer " + noraToken)
                .param("company", "Google"))
            .andExpect(status().isOk())
            .andReturn();
        JsonNode googleJob = objectMapper.readTree(jobsRes.getResponse().getContentAsString()).get(0);
        long jobId = googleJob.get("id").asLong();
        long assessmentId = googleJob.get("assessmentId").asLong();

        MvcResult applyRes = mockMvc.perform(post("/api/candidate/applications")
                .header("Authorization", "Bearer " + noraToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(Map.of("jobId", jobId))))
            .andExpect(status().isCreated())
            .andReturn();
        long appId = objectMapper.readTree(applyRes.getResponse().getContentAsString()).get("id").asLong();

        mockMvc.perform(post("/api/candidate/applications")
                .header("Authorization", "Bearer " + noraToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(Map.of("jobId", jobId))))
            .andExpect(status().isConflict());

        // 5. Referrer verifies certificate
        mockMvc.perform(patch("/api/referrer/certificates/" + certId + "/verify")
                .header("Authorization", "Bearer " + sarahToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(Map.of(
                    "status", "Approved",
                    "notes", "Looks authentic"
                ))))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.status").value("Approved"));

        // 6. Gate check: mock interview must be 403 BEFORE passing assessment
        mockMvc.perform(get("/api/candidate/mock-interviews/questions")
                .header("Authorization", "Bearer " + noraToken)
                .param("jobId", String.valueOf(jobId)))
            .andExpect(status().isForbidden());

        // 7. Candidate fetches assessment: correctOptionIndex MUST NOT be exposed!
        MvcResult candAsmRes = mockMvc.perform(get("/api/candidate/assessments/" + assessmentId + "/questions")
                .header("Authorization", "Bearer " + noraToken))
            .andExpect(status().isOk())
            .andReturn();
        JsonNode candQuestions = objectMapper.readTree(candAsmRes.getResponse().getContentAsString()).get("questions");
        assertTrue(candQuestions.size() >= 5);
        assertTrue(candQuestions.get(0).get("correctOptionIndex") == null || candQuestions.get(0).get("correctOptionIndex").isNull(),
            "Candidate assessment endpoint must NEVER expose correctOptionIndex");

        // Referrer DOES see correctOptionIndex so our test can read the answer key like an authorized referrer
        MvcResult refAsmRes = mockMvc.perform(get("/api/referrer/assessments")
                .header("Authorization", "Bearer " + sarahToken))
            .andExpect(status().isOk())
            .andReturn();
        JsonNode refAsmList = objectMapper.readTree(refAsmRes.getResponse().getContentAsString());
        JsonNode targetRefAsm = null;
        for (JsonNode item : refAsmList) {
            if (item.get("id").asLong() == assessmentId) {
                targetRefAsm = item;
                break;
            }
        }
        assertNotNull(targetRefAsm);

        // Attempt 1: deliberate fail (pick wrong answer for all)
        List<Map<String, Object>> wrongAnswers = new ArrayList<>();
        List<Map<String, Object>> rightAnswers = new ArrayList<>();
        for (JsonNode qNode : targetRefAsm.get("questions")) {
            long qId = qNode.get("id").asLong();
            int correctIdx = qNode.get("correctOptionIndex").asInt();
            int wrongIdx = (correctIdx + 1) % qNode.get("options").size();
            wrongAnswers.add(Map.of("questionId", qId, "selectedOptionIndex", wrongIdx));
            rightAnswers.add(Map.of("questionId", qId, "selectedOptionIndex", correctIdx));
        }

        mockMvc.perform(post("/api/candidate/assessments/" + assessmentId + "/submit")
                .header("Authorization", "Bearer " + noraToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(Map.of(
                    "applicationId", appId,
                    "answers", wrongAnswers
                ))))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.passed").value(false))
            .andExpect(jsonPath("$.score").value(0));

        // Attempt 2: pass with 100%
        mockMvc.perform(post("/api/candidate/assessments/" + assessmentId + "/submit")
                .header("Authorization", "Bearer " + noraToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(Map.of(
                    "applicationId", appId,
                    "answers", rightAnswers
                ))))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.passed").value(true))
            .andExpect(jsonPath("$.score").value(100));

        // Attempt 3: must be blocked by maxAttempts (2)
        mockMvc.perform(post("/api/candidate/assessments/" + assessmentId + "/submit")
                .header("Authorization", "Bearer " + noraToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(Map.of(
                    "applicationId", appId,
                    "answers", rightAnswers
                ))))
            .andExpect(status().isBadRequest());

        // 8. Mock interview is now unlocked!
        MvcResult iqRes = mockMvc.perform(get("/api/candidate/mock-interviews/questions")
                .header("Authorization", "Bearer " + noraToken)
                .param("jobId", String.valueOf(jobId)))
            .andExpect(status().isOk())
            .andReturn();
        JsonNode iQuestions = objectMapper.readTree(iqRes.getResponse().getContentAsString());
        assertFalse(iQuestions.isEmpty());

        List<Map<String, Object>> intResponses = new ArrayList<>();
        for (JsonNode iq : iQuestions) {
            intResponses.add(Map.of(
                "questionId", iq.get("id").asLong(),
                "textAnswer", "I design scalable frontend state boundaries, optimize memoization, and verify end-to-end resilience with automated tests."
            ));
        }

        mockMvc.perform(post("/api/candidate/mock-interviews/submit")
                .header("Authorization", "Bearer " + noraToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(Map.of(
                    "applicationId", appId,
                    "jobId", jobId,
                    "responseMode", "text",
                    "responses", intResponses
                ))))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.simulated").value(true))
            .andExpect(jsonPath("$.overallScore", greaterThan(0.0)));

        // 9. Payment gate check BEFORE referral approval -> must be blocked
        mockMvc.perform(post("/api/candidate/payments/simulated")
                .header("Authorization", "Bearer " + noraToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(Map.of(
                    "applicationId", appId,
                    "method", "Credit Card (Simulated)"
                ))))
            .andExpect(status().isBadRequest());

        // 10. Referrer approves referral
        mockMvc.perform(patch("/api/referrer/referrals/" + appId + "/decision")
                .header("Authorization", "Bearer " + sarahToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(Map.of(
                    "decision", "Approved",
                    "feedback", "Strong technical depth across React and testing."
                ))))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.status").value("Approved"));

        // 11. Candidate pays simulated referral fee -> 2nd duplicate payment blocked
        mockMvc.perform(post("/api/candidate/payments/simulated")
                .header("Authorization", "Bearer " + noraToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(Map.of(
                    "applicationId", appId,
                    "method", "Credit Card (Simulated)",
                    "cardNumber", "4242424242424242"
                ))))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.status").value("Successful"))
            .andExpect(jsonPath("$.simulated").value(true));

        mockMvc.perform(post("/api/candidate/payments/simulated")
                .header("Authorization", "Bearer " + noraToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(Map.of(
                    "applicationId", appId,
                    "method", "Credit Card (Simulated)"
                ))))
            .andExpect(status().isConflict());

        // 12. Referrer marks referral submitted to Google portal
        mockMvc.perform(post("/api/referrer/referrals/" + appId + "/submit")
                .header("Authorization", "Bearer " + sarahToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(Map.of(
                    "internalReferenceCode", "GOOG-INT-2026-99"
                ))))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.status").value("Referral Submitted"))
            .andExpect(jsonPath("$.internalReferenceCode").value("GOOG-INT-2026-99"));
    }

    @Test
    void t05_adminDeactivationAndComplaintsAndNotifications() throws Exception {
        String adminToken = loginAndGetToken("admin@skill2refer.com", "admin123");

        // Register disposable user
        MvcResult regRes = mockMvc.perform(post("/api/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(Map.of(
                    "name", "Temp User",
                    "email", "temp.user@example.com",
                    "password", "TempPass123!",
                    "role", "candidate"
                ))))
            .andExpect(status().isCreated())
            .andReturn();
        JsonNode regJson = objectMapper.readTree(regRes.getResponse().getContentAsString());
        String tempToken = regJson.get("token").asText();
        long tempId = regJson.get("user").get("id").asLong();

        // Candidate submits a complaint
        MvcResult cmpRes = mockMvc.perform(post("/api/complaints")
                .header("Authorization", "Bearer " + tempToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(Map.of(
                    "category", "Technical",
                    "subject", "Need profile verification check",
                    "description", "Testing persisted support ticket creation.",
                    "priority", "High"
                ))))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.status").value("Open"))
            .andReturn();
        long cmpId = objectMapper.readTree(cmpRes.getResponse().getContentAsString()).get("id").asLong();

        // Admin updates complaint status
        mockMvc.perform(patch("/api/admin/complaints/" + cmpId + "/status")
                .header("Authorization", "Bearer " + adminToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(Map.of(
                    "status", "Resolved",
                    "adminNotes", "Verified and resolved."
                ))))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.status").value("Resolved"));

        // Admin deactivates temp user -> existing JWT stops working!
        mockMvc.perform(patch("/api/admin/users/" + tempId + "/status")
                .header("Authorization", "Bearer " + adminToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(Map.of(
                    "reason", "Compliance hold during integration test"
                ))))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.status").value("deactivated"));

        mockMvc.perform(get("/api/candidate/jobs")
                .header("Authorization", "Bearer " + tempToken))
            .andExpect(status().isUnauthorized());

        mockMvc.perform(post("/api/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(Map.of(
                    "email", "temp.user@example.com",
                    "password", "TempPass123!"
                ))))
            .andExpect(status().isForbidden());
    }
}
