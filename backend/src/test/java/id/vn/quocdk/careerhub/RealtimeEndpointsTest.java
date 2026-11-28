package id.vn.quocdk.careerhub;

import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.authentication;
import static org.springframework.security.test.web.servlet.setup.SecurityMockMvcConfigurers.springSecurity;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import id.vn.quocdk.careerhub.entity.Application;
import id.vn.quocdk.careerhub.entity.Company;
import id.vn.quocdk.careerhub.entity.Job;
import id.vn.quocdk.careerhub.entity.Resume;
import id.vn.quocdk.careerhub.entity.User;
import id.vn.quocdk.careerhub.entity.UserRole;
import id.vn.quocdk.careerhub.repository.ApplicationRepository;
import id.vn.quocdk.careerhub.repository.CompanyRepository;
import id.vn.quocdk.careerhub.repository.JobRepository;
import id.vn.quocdk.careerhub.repository.ResumeRepository;
import id.vn.quocdk.careerhub.repository.UserRepository;
import id.vn.quocdk.careerhub.security.UserPrincipal;
import id.vn.quocdk.careerhub.service.NotificationService;
import java.time.Instant;
import java.util.List;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.context.WebApplicationContext;

@SpringBootTest
@Transactional
class RealtimeEndpointsTest {

    @Autowired
    private WebApplicationContext wac;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private CompanyRepository companyRepository;

    @Autowired
    private JobRepository jobRepository;

    @Autowired
    private ResumeRepository resumeRepository;

    @Autowired
    private ApplicationRepository applicationRepository;

    @Autowired
    private NotificationService notificationService;

    @Test
    void chatAndNotificationEndpointsWorkEndToEnd() throws Exception {
        MockMvc mockMvc = MockMvcBuilders.webAppContextSetup(wac).apply(springSecurity()).build();

        Company company = companyRepository.save(Company.builder()
                .name("Realtime Co")
                .slug("realtime-co-" + UUID.randomUUID())
                .status(true)
                .build());
        User hr = userRepository.save(User.builder()
                .name("Realtime HR")
                .email("rt-hr-" + UUID.randomUUID() + "@test.com")
                .password("hash")
                .role(UserRole.HR)
                .company(company)
                .build());
        User candidate = userRepository.save(User.builder()
                .name("Realtime Candidate")
                .email("rt-cand-" + UUID.randomUUID() + "@test.com")
                .password("hash")
                .role(UserRole.CANDIDATE)
                .build());

        var hrAuth = new UsernamePasswordAuthenticationToken(
                new UserPrincipal(hr.getId(), hr.getEmail(), "HR"),
                null,
                List.of(new SimpleGrantedAuthority("ROLE_HR")));
        var candAuth = new UsernamePasswordAuthenticationToken(
                new UserPrincipal(candidate.getId(), candidate.getEmail(), "CANDIDATE"),
                null,
                List.of(new SimpleGrantedAuthority("ROLE_CANDIDATE")));

        Resume publicResume = resumeRepository.save(Resume.builder()
                .user(candidate)
                .fileName("cv.pdf")
                .fileUrl("https://cdn.test/cv.pdf")
                .isPublic(true)
                .build());
        Job job = jobRepository.save(Job.builder()
                .company(company)
                .title("Senior Java Engineer")
                .slug("senior-java-" + UUID.randomUUID())
                .build());
        Application app = applicationRepository.save(Application.builder()
                .resume(publicResume)
                .job(job)
                .email(candidate.getEmail())
                .name(candidate.getName())
                .phone("0901234567")
                .appliedAt(Instant.now())
                .build());

        // Start conversation via HR application + TalentSearch + Candidate application
        MvcResult hrStartRes = mockMvc.perform(post("/api/v1/hr/applications/{id}/conversation", app.getId())
                        .with(authentication(hrAuth)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.otherPartyName").value("Realtime Candidate"))
                .andReturn();
        JsonNode hrStartJson = objectMapper.readTree(hrStartRes.getResponse().getContentAsString());
        String conversationId = hrStartJson.get("data").get("id").asText();

        mockMvc.perform(post("/api/v1/hr/talent-search/{resumeId}/conversation", publicResume.getId())
                        .with(authentication(hrAuth)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.id").value(conversationId));

        mockMvc.perform(post("/api/v1/candidate/applications/{id}/conversation", app.getId())
                        .with(authentication(candAuth)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.id").value(conversationId));

        // HR sends a message -> Candidate unread count = 1
        mockMvc.perform(post("/api/v1/hr/conversations/{cid}/messages", conversationId)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"content\":\"Xin chào ứng viên\"}")
                        .with(authentication(hrAuth)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.senderRole").value("HR"))
                .andExpect(jsonPath("$.data.content").value("Xin chào ứng viên"));

        mockMvc.perform(get("/api/v1/candidate/conversations/unread-count").with(authentication(candAuth)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data").value(1));

        // Candidate lists conversations & messages, marks as read -> unread count = 0
        mockMvc.perform(get("/api/v1/candidate/conversations").with(authentication(candAuth)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.items[0].id").value(conversationId));

        mockMvc.perform(get("/api/v1/candidate/conversations/{cid}/messages", conversationId)
                        .with(authentication(candAuth)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.items[0].content").value("Xin chào ứng viên"));

        mockMvc.perform(post("/api/v1/candidate/conversations/{cid}/read", conversationId)
                        .with(authentication(candAuth)))
                .andExpect(status().isOk());

        mockMvc.perform(get("/api/v1/candidate/conversations/unread-count").with(authentication(candAuth)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data").value(0));

        // Candidate replies -> HR unread count = 1 -> HR lists, reads, marks as read -> 0
        mockMvc.perform(post("/api/v1/candidate/conversations/{cid}/messages", conversationId)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"content\":\"Dạ em chào anh/chị\"}")
                        .with(authentication(candAuth)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.senderRole").value("Candidate"));

        mockMvc.perform(get("/api/v1/hr/conversations/unread-count").with(authentication(hrAuth)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data").value(1));

        mockMvc.perform(get("/api/v1/hr/conversations").with(authentication(hrAuth)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.items[0].id").value(conversationId));

        mockMvc.perform(get("/api/v1/hr/conversations/{cid}/messages", conversationId)
                        .with(authentication(hrAuth)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.items[1].content").value("Dạ em chào anh/chị"));

        mockMvc.perform(post("/api/v1/hr/conversations/{cid}/read", conversationId)
                        .with(authentication(hrAuth)))
                .andExpect(status().isOk());

        mockMvc.perform(get("/api/v1/hr/conversations/unread-count").with(authentication(hrAuth)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data").value(0));

        // Notifications: create -> get list (unreadCount=1) -> read-all -> unreadCount=0
        notificationService.createNotification(
                candidate, "NewMessage", "Tin nhắn mới", "HR vừa nhắn tin", "/chat");

        mockMvc.perform(get("/api/v1/notifications").with(authentication(candAuth)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.unreadCount").value(1))
                .andExpect(jsonPath("$.data.notifications.items[0].title").value("Tin nhắn mới"));

        mockMvc.perform(post("/api/v1/notifications/read-all").with(authentication(candAuth)))
                .andExpect(status().isOk());

        mockMvc.perform(get("/api/v1/notifications").with(authentication(candAuth)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.unreadCount").value(0));
    }
}
