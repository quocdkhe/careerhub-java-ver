package id.vn.quocdk.careerhub;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.authentication;
import static org.springframework.security.test.web.servlet.setup.SecurityMockMvcConfigurers.springSecurity;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import id.vn.quocdk.careerhub.entity.Application;
import id.vn.quocdk.careerhub.entity.Job;
import id.vn.quocdk.careerhub.entity.Resume;
import id.vn.quocdk.careerhub.entity.User;
import id.vn.quocdk.careerhub.repository.ApplicationRepository;
import id.vn.quocdk.careerhub.repository.JobRepository;
import id.vn.quocdk.careerhub.repository.ResumeRepository;
import id.vn.quocdk.careerhub.repository.UserRepository;
import id.vn.quocdk.careerhub.security.UserPrincipal;
import id.vn.quocdk.careerhub.service.AiServiceClient;
import java.util.List;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.context.WebApplicationContext;

@SpringBootTest
@Transactional
class GenerateNarrativeTest {

    @Autowired
    private WebApplicationContext wac;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private ApplicationRepository applicationRepository;

    @Autowired
    private ResumeRepository resumeRepository;

    @Autowired
    private JobRepository jobRepository;

    @MockitoBean
    private AiServiceClient aiServiceClient;

    @Test
    void generateNarrativeHappyPathAndErrorCases() throws Exception {
        MockMvc mockMvc = MockMvcBuilders.webAppContextSetup(wac).apply(springSecurity()).build();

        User hrTest1 = userRepository.findByEmail("hr-test1@gmail.com").orElseThrow();
        var hrAuth = authFor(hrTest1);

        Application app = applicationRepository.findAll().stream()
                .filter(a -> a.getJob().getId().equals(UUID.fromString("2261791f-986e-4212-abde-a5ed31ab46cd")))
                .findFirst()
                .orElseThrow();

        Resume resume = app.getResume();
        resume.setParsedCv("{\"name\":\"Test Candidate\",\"skills\":[\"Java\"]}");
        resumeRepository.saveAndFlush(resume);

        Job job = app.getJob();
        job.setParsedJd("{\"title\":\"Java Dev\",\"must_have_skills\":[\"Java\"]}");
        jobRepository.saveAndFlush(job);

        app.setScoreDetails("{\"final_score\":80,\"scores\":{\"skills\":80},\"evaluation\":{\"narrative\":\"old\"}}");
        applicationRepository.saveAndFlush(app);

        when(aiServiceClient.evaluate(any(), any()))
                .thenReturn(new AiServiceClient.EvaluateResult("Ứng viên phù hợp với vị trí.", true));

        mockMvc.perform(post("/api/v1/hr/applications/{applicationId}/narrative", app.getId())
                        .with(authentication(hrAuth)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.message").value("Tạo gợi ý từ AI thành công"))
                .andExpect(jsonPath("$.data.narrative").value("Ứng viên phù hợp với vị trí."))
                .andExpect(jsonPath("$.data.isValidCv").value(true));

        // Merged into score_details and reflected by getApplicationDetail
        mockMvc.perform(get("/api/v1/hr/applications/{applicationId}", app.getId())
                        .with(authentication(hrAuth)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.score.narrative").value("Ứng viên phù hợp với vị trí."));

        // AI service returns null -> 409
        when(aiServiceClient.evaluate(any(), any())).thenReturn(null);
        mockMvc.perform(post("/api/v1/hr/applications/{applicationId}/narrative", app.getId())
                        .with(authentication(hrAuth)))
                .andExpect(status().isConflict());

        // Another company's HR -> 404
        User otherHr = userRepository.findByEmail("hr@sun-asterisk.com").orElseThrow();
        mockMvc.perform(post("/api/v1/hr/applications/{applicationId}/narrative", app.getId())
                        .with(authentication(authFor(otherHr))))
                .andExpect(status().isNotFound());

        // Missing parsed_cv -> 409
        resume.setParsedCv(null);
        resumeRepository.saveAndFlush(resume);
        mockMvc.perform(post("/api/v1/hr/applications/{applicationId}/narrative", app.getId())
                        .with(authentication(hrAuth)))
                .andExpect(status().isConflict());
    }

    private UsernamePasswordAuthenticationToken authFor(User user) {
        UserPrincipal principal = new UserPrincipal(user.getId(), user.getEmail(), user.getRole().name());
        return new UsernamePasswordAuthenticationToken(
                principal, null, List.of(new SimpleGrantedAuthority("ROLE_" + user.getRole().name())));
    }
}
