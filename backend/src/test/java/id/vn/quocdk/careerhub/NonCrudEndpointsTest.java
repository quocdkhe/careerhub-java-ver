package id.vn.quocdk.careerhub;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.authentication;
import static org.springframework.security.test.web.servlet.setup.SecurityMockMvcConfigurers.springSecurity;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import id.vn.quocdk.careerhub.entity.Company;
import id.vn.quocdk.careerhub.entity.Job;
import id.vn.quocdk.careerhub.entity.Resume;
import id.vn.quocdk.careerhub.entity.User;
import id.vn.quocdk.careerhub.entity.UserRole;
import id.vn.quocdk.careerhub.repository.CompanyRepository;
import id.vn.quocdk.careerhub.repository.JobRepository;
import id.vn.quocdk.careerhub.repository.ResumeRepository;
import id.vn.quocdk.careerhub.repository.UserRepository;
import id.vn.quocdk.careerhub.security.UserPrincipal;
import id.vn.quocdk.careerhub.service.EmailService;
import id.vn.quocdk.careerhub.service.FileService;
import java.util.List;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.context.WebApplicationContext;

@SpringBootTest
@Transactional
class NonCrudEndpointsTest {

    @Autowired
    private WebApplicationContext wac;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private CompanyRepository companyRepository;

    @Autowired
    private JobRepository jobRepository;

    @Autowired
    private ResumeRepository resumeRepository;

    @MockitoBean
    private FileService fileService;

    @MockitoBean
    private EmailService emailService;

    @Test
    void dashboardsAndCompanyRegisterAndUploadAndApplyWork() throws Exception {
        MockMvc mockMvc = MockMvcBuilders.webAppContextSetup(wac).apply(springSecurity()).build();
        when(fileService.uploadFile(any())).thenReturn("https://cdn.test/file.pdf");

        User admin = userRepository.save(User.builder()
                .name("Test Admin")
                .email("admin-dash-" + UUID.randomUUID() + "@test.com")
                .password("hash")
                .role(UserRole.ADMIN)
                .build());
        var adminAuth = new UsernamePasswordAuthenticationToken(
                new UserPrincipal(admin.getId(), admin.getEmail(), "ADMIN"),
                null,
                List.of(new SimpleGrantedAuthority("ROLE_ADMIN")));

        mockMvc.perform(get("/api/v1/admin/dashboard").with(authentication(adminAuth)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.summary").exists())
                .andExpect(jsonPath("$.data.statusBreakdown").isArray());

        User hr = userRepository.findByEmail("hr-test1@gmail.com").orElseThrow();
        var hrAuth = new UsernamePasswordAuthenticationToken(
                new UserPrincipal(hr.getId(), hr.getEmail(), "HR"),
                null,
                List.of(new SimpleGrantedAuthority("ROLE_HR")));

        mockMvc.perform(get("/api/v1/hr/dashboard").with(authentication(hrAuth)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.summary").exists())
                .andExpect(jsonPath("$.data.statusBreakdown").isArray());

        UUID hrJobId = jobRepository.findAll().stream()
                .filter(j -> j.getCompany().getId().equals(hr.getCompany().getId()))
                .findFirst()
                .orElseThrow()
                .getId();
        mockMvc.perform(get("/api/v1/hr/dashboard")
                        .param("from", "2025-12-27")
                        .param("to", "2026-11-27")
                        .param("jobId", hrJobId.toString())
                        .with(authentication(hrAuth)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.range.jobId").value(hrJobId.toString()));

        mockMvc.perform(get("/api/v1/hr/company/branch/getbyUId").with(authentication(hrAuth)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data").isArray());

        // Public ERC upload
        MockMultipartFile ercFile = new MockMultipartFile(
                "file", "erc.pdf", MediaType.APPLICATION_PDF_VALUE, "pdf-bytes".getBytes());
        mockMvc.perform(multipart("/api/v1/companies/upload-erc").file(ercFile))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data").value("https://cdn.test/file.pdf"));

        // Public HR company registration
        String regEmail = "newhr-" + UUID.randomUUID() + "@test.com";
        String regBody = """
                {
                  "hrName": "New HR",
                  "email": "%s",
                  "password": "Password123!",
                  "phone": "0901234567",
                  "companyName": "New Test Co %s",
                  "taxCode": "%s"
                }
                """.formatted(regEmail, UUID.randomUUID(), UUID.randomUUID().toString().substring(0, 10));
        mockMvc.perform(post("/api/v1/companies/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(regBody))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true));

        // Candidate upload resume + apply job
        User candidate = userRepository.save(User.builder()
                .name("Test Candidate")
                .email("cand-" + UUID.randomUUID() + "@test.com")
                .password("hash")
                .role(UserRole.CANDIDATE)
                .build());
        var candAuth = new UsernamePasswordAuthenticationToken(
                new UserPrincipal(candidate.getId(), candidate.getEmail(), "CANDIDATE"),
                null,
                List.of(new SimpleGrantedAuthority("ROLE_CANDIDATE")));

        MockMultipartFile cvFile = new MockMultipartFile(
                "file", "my-cv.pdf", MediaType.APPLICATION_PDF_VALUE, "cv-bytes".getBytes());
        mockMvc.perform(multipart("/api/v1/candidate/resumes").file(cvFile).with(authentication(candAuth)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.fileName").value("my-cv.pdf"))
                .andExpect(jsonPath("$.data.fileUrl").value("https://cdn.test/file.pdf"));

        Resume savedResume = resumeRepository.findByUserIdOrderByCreatedAtDesc(candidate.getId()).get(0);
        Company company = companyRepository.save(Company.builder()
                .name("Target Co")
                .slug("target-co-" + UUID.randomUUID())
                .status(true)
                .build());
        Job job = jobRepository.save(Job.builder()
                .company(company)
                .title("Backend Java Dev")
                .slug("backend-java-" + UUID.randomUUID())
                .build());

        String applyBody = """
                {
                  "resumeId": "%s",
                  "jobId": "%s",
                  "email": "%s",
                  "name": "Test Candidate",
                  "phone": "0909999999",
                  "coverLetter": "Hello"
                }
                """.formatted(savedResume.getId(), job.getId(), candidate.getEmail());
        mockMvc.perform(post("/api/v1/candidate/applications")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(applyBody)
                        .with(authentication(candAuth)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.jobId").value(job.getId().toString()))
                .andExpect(jsonPath("$.data.resumeId").value(savedResume.getId().toString()));
    }
}
