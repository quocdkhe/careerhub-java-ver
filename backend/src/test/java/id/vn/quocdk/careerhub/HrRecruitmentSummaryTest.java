package id.vn.quocdk.careerhub;

import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.authentication;
import static org.springframework.security.test.web.servlet.setup.SecurityMockMvcConfigurers.springSecurity;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import id.vn.quocdk.careerhub.entity.Application;
import id.vn.quocdk.careerhub.entity.User;
import id.vn.quocdk.careerhub.repository.ApplicationRepository;
import id.vn.quocdk.careerhub.repository.UserRepository;
import id.vn.quocdk.careerhub.security.UserPrincipal;
import java.util.List;
import java.util.UUID;
import org.junit.jupiter.api.Assertions;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.context.WebApplicationContext;

@SpringBootTest
@Transactional
class HrRecruitmentSummaryTest {

    @Autowired
    private WebApplicationContext wac;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private ApplicationRepository applicationRepository;

    @Test
    void applicationSummaryWithExistingSeededHrUsers() throws Exception {
        MockMvc mockMvc = MockMvcBuilders.webAppContextSetup(wac).apply(springSecurity()).build();

        // HR user with 0 jobs
        User emptyHr = userRepository.findByEmail("hr@sun-asterisk.com").orElseThrow();
        UserPrincipal emptyPrincipal = new UserPrincipal(emptyHr.getId(), emptyHr.getEmail(), emptyHr.getRole().name());
        var emptyAuth = new UsernamePasswordAuthenticationToken(
                emptyPrincipal, null, List.of(new SimpleGrantedAuthority("ROLE_HR")));
        mockMvc.perform(get("/api/v1/hr/jobs/application-summary")
                        .param("page", "1")
                        .param("pageSize", "10")
                        .with(authentication(emptyAuth)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.items").isEmpty())
                .andExpect(jsonPath("$.data.totalCount").value(0));

        // HR user with jobs (including pgvector jd_embedding)
        User axonHr = userRepository.findByEmail("hr@axon-active.com").orElseThrow();
        UserPrincipal axonPrincipal = new UserPrincipal(axonHr.getId(), axonHr.getEmail(), axonHr.getRole().name());
        var axonAuth = new UsernamePasswordAuthenticationToken(
                axonPrincipal, null, List.of(new SimpleGrantedAuthority("ROLE_HR")));
        mockMvc.perform(get("/api/v1/hr/jobs/application-summary")
                        .param("page", "1")
                        .param("pageSize", "10")
                        .with(authentication(axonAuth)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.items").isNotEmpty());

        // HR user with jobs, search that returns empty
        mockMvc.perform(get("/api/v1/hr/jobs/application-summary")
                        .param("page", "1")
                        .param("pageSize", "10")
                        .param("search", "zzzznonexistent")
                        .param("status", "Open")
                        .with(authentication(axonAuth)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.items").isEmpty())
                .andExpect(jsonPath("$.data.totalCount").value(0));

        // HR user listing candidates for a job with ported applications
        User hrTest1 = userRepository.findByEmail("hr-test1@gmail.com").orElseThrow();
        UserPrincipal hrTest1Principal = new UserPrincipal(hrTest1.getId(), hrTest1.getEmail(), hrTest1.getRole().name());
        var hrTest1Auth = new UsernamePasswordAuthenticationToken(
                hrTest1Principal, null, List.of(new SimpleGrantedAuthority("ROLE_HR")));
        mockMvc.perform(get("/api/v1/hr/jobs/2261791f-986e-4212-abde-a5ed31ab46cd/candidates")
                        .param("page", "1")
                        .param("pageSize", "10")
                        .with(authentication(hrTest1Auth)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.items").isNotEmpty());

        // Update application status (case-insensitive -> canonical PascalCase)
        UUID appId = applicationRepository
                .findAll()
                .stream()
                .filter(a -> a.getJob().getId().equals(UUID.fromString("2261791f-986e-4212-abde-a5ed31ab46cd")))
                .findFirst()
                .orElseThrow()
                .getId();

        mockMvc.perform(post("/api/v1/hr/applications/{applicationId}/status", appId)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"status\":\"interview\"}")
                        .with(authentication(hrTest1Auth)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.message").value("Cập nhật trạng thái đơn ứng tuyển thành công"));

        Application updated = applicationRepository.findById(appId).orElseThrow();
        Assertions.assertEquals("Interview", updated.getStatus());

        // Invalid status -> 400
        mockMvc.perform(post("/api/v1/hr/applications/{applicationId}/status", appId)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"status\":\"InvalidStatus\"}")
                        .with(authentication(hrTest1Auth)))
                .andExpect(status().isBadRequest());

        // Application owned by another company -> 404
        mockMvc.perform(post("/api/v1/hr/applications/{applicationId}/status", appId)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"status\":\"Offer\"}")
                        .with(authentication(axonAuth)))
                .andExpect(status().isNotFound());
    }
}
