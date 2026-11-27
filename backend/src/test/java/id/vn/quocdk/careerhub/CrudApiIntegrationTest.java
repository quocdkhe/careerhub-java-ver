package id.vn.quocdk.careerhub;

import static org.hamcrest.Matchers.greaterThanOrEqualTo;
import static org.hamcrest.Matchers.hasSize;
import static org.hamcrest.Matchers.is;
import static org.hamcrest.Matchers.notNullValue;
import static org.hamcrest.Matchers.nullValue;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.authentication;
import static org.springframework.security.test.web.servlet.setup.SecurityMockMvcConfigurers.springSecurity;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import id.vn.quocdk.careerhub.entity.Application;
import id.vn.quocdk.careerhub.entity.Company;
import id.vn.quocdk.careerhub.entity.CompanyBranch;
import id.vn.quocdk.careerhub.entity.Job;
import id.vn.quocdk.careerhub.entity.JobCategory;
import id.vn.quocdk.careerhub.entity.JobLevel;
import id.vn.quocdk.careerhub.entity.JobSubcategory;
import id.vn.quocdk.careerhub.entity.Resume;
import id.vn.quocdk.careerhub.entity.User;
import id.vn.quocdk.careerhub.entity.UserRole;
import id.vn.quocdk.careerhub.repository.ApplicationRepository;
import id.vn.quocdk.careerhub.repository.CompanyBranchRepository;
import id.vn.quocdk.careerhub.repository.CompanyRepository;
import id.vn.quocdk.careerhub.repository.CvRepository;
import id.vn.quocdk.careerhub.repository.FeedbackRepository;
import id.vn.quocdk.careerhub.repository.JobCategoryRepository;
import id.vn.quocdk.careerhub.repository.JobLevelMappingRepository;
import id.vn.quocdk.careerhub.repository.JobLevelRepository;
import id.vn.quocdk.careerhub.repository.JobRepository;
import id.vn.quocdk.careerhub.repository.JobSubcategoryRepository;
import id.vn.quocdk.careerhub.repository.ResumeRepository;
import id.vn.quocdk.careerhub.repository.SavedTalentRepository;
import id.vn.quocdk.careerhub.repository.UserRepository;
import id.vn.quocdk.careerhub.security.UserPrincipal;
import java.math.BigDecimal;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.UUID;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.context.WebApplicationContext;

@SpringBootTest
@Transactional
class CrudApiIntegrationTest {

    @Autowired
    private WebApplicationContext wac;

    private MockMvc mockMvc;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private CompanyRepository companyRepository;

    @Autowired
    private CompanyBranchRepository branchRepository;

    @Autowired
    private JobCategoryRepository categoryRepository;

    @Autowired
    private JobSubcategoryRepository subcategoryRepository;

    @Autowired
    private JobLevelRepository levelRepository;

    @Autowired
    private JobRepository jobRepository;

    @Autowired
    private JobLevelMappingRepository jobLevelMappingRepository;

    @Autowired
    private ResumeRepository resumeRepository;

    @Autowired
    private ApplicationRepository applicationRepository;

    @Autowired
    private CvRepository cvRepository;

    @Autowired
    private FeedbackRepository feedbackRepository;

    @Autowired
    private SavedTalentRepository savedTalentRepository;

    private User adminUser;
    private User hrUser;
    private User candidateUser;
    private User otherCandidate;
    private Company approvedCompany;
    private CompanyBranch branch;
    private JobCategory category;
    private JobSubcategory subcategory;
    private JobLevel level;

    @BeforeEach
    void setUp() {
        mockMvc = MockMvcBuilders.webAppContextSetup(wac)
                .apply(springSecurity())
                .build();

        String suffix = UUID.randomUUID().toString().substring(0, 8);

        approvedCompany = companyRepository.save(Company.builder()
                .name("Tech Corp " + suffix)
                .slug("tech-corp-" + suffix)
                .taxCode("TAX-" + suffix)
                .country("Vietnam")
                .companyType("Product")
                .teamSize("100-500")
                .overview("Great company")
                .benefits("Free lunch")
                .teamPhotoUrls("[\"https://cdn.example.com/1.png\"]")
                .status(true)
                .build());

        branch = branchRepository.save(CompanyBranch.builder()
                .company(approvedCompany)
                .name("HQ Ho Chi Minh")
                .address("123 Nguyen Hue")
                .city("Ho Chi Minh")
                .citySlug("ho-chi-minh")
                .build());

        adminUser = userRepository.save(User.builder()
                .name("Admin")
                .email("admin-" + suffix + "@test.com")
                .password("hashed")
                .role(UserRole.ADMIN)
                .build());

        hrUser = userRepository.save(User.builder()
                .name("HR User")
                .email("hr-" + suffix + "@test.com")
                .password("hashed")
                .role(UserRole.HR)
                .company(approvedCompany)
                .build());

        candidateUser = userRepository.save(User.builder()
                .name("Candidate One")
                .email("cand-" + suffix + "@test.com")
                .phone("0901234567")
                .password("hashed")
                .role(UserRole.CANDIDATE)
                .build());

        otherCandidate = userRepository.save(User.builder()
                .name("Candidate Two")
                .email("cand2-" + suffix + "@test.com")
                .password("hashed")
                .role(UserRole.CANDIDATE)
                .build());

        category = categoryRepository.save(JobCategory.builder()
                .name("Software Engineering " + suffix)
                .slug("software-eng-" + suffix)
                .build());

        subcategory = subcategoryRepository.save(JobSubcategory.builder()
                .category(category)
                .name("Backend " + suffix)
                .slug("backend-" + suffix)
                .build());

        level = levelRepository.save(JobLevel.builder()
                .title("Senior " + suffix)
                .slug("senior-" + suffix)
                .build());
    }

    private Authentication auth(User user) {
        UserPrincipal principal = new UserPrincipal(
                user.getId(), user.getEmail(), user.getRole().name());
        return new UsernamePasswordAuthenticationToken(
                principal, null, List.of(new SimpleGrantedAuthority("ROLE_" + user.getRole().name())));
    }

    @Test
    void feedbackAndAdminFeedbackCrud() throws Exception {
        // Anonymous feedback submit
        mockMvc.perform(post("/api/v1/feedbacks")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "topic": "JobSearch",
                                  "description": "Search filter works great!",
                                  "email": "user@example.com",
                                  "satisfaction": "Good"
                                }
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success", is(true)))
                .andExpect(jsonPath("$.status", is(200)))
                .andExpect(jsonPath("$.message", is("Gửi phản hồi thành công. Cảm ơn góp ý của bạn!")));

        // Validation error (blank description)
        mockMvc.perform(post("/api/v1/feedbacks")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                { "topic": "JobSearch", "description": "" }
                                """))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.success", is(false)))
                .andExpect(jsonPath("$.errorCode", is("BAD_REQUEST")));

        // Candidate forbidden from admin feedbacks
        mockMvc.perform(get("/api/v1/admin/feedbacks").with(authentication(auth(candidateUser))))
                .andExpect(status().isForbidden());

        // Admin lists feedbacks
        MvcResult res = mockMvc.perform(get("/api/v1/admin/feedbacks")
                        .param("topic", "JobSearch")
                        .param("status", "Unseen")
                        .with(authentication(auth(adminUser))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success", is(true)))
                .andExpect(jsonPath("$.data.items", hasSize(greaterThanOrEqualTo(1))))
                .andExpect(jsonPath("$.data.items[0].status", is("Unseen")))
                .andReturn();

        String body = res.getResponse().getContentAsString();
        String feedbackId = com.jayway.jsonpath.JsonPath.read(body, "$.data.items[0].id");

        // Mark as seen
        mockMvc.perform(patch("/api/v1/admin/feedbacks/{id}/seen", feedbackId)
                        .with(authentication(auth(adminUser))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success", is(true)));

        // Mark non-existent feedback -> 404
        mockMvc.perform(patch("/api/v1/admin/feedbacks/{id}/seen", UUID.randomUUID())
                        .with(authentication(auth(adminUser))))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.errorCode", is("NOT_FOUND")));
    }

    @Test
    void publicCompanyReadApis() throws Exception {
        mockMvc.perform(get("/api/v1/companies/top").param("limit", "5"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success", is(true)))
                .andExpect(jsonPath("$.data", hasSize(greaterThanOrEqualTo(1))));

        mockMvc.perform(get("/api/v1/companies").param("search", approvedCompany.getName()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.items[0].slug", is(approvedCompany.getSlug())))
                .andExpect(jsonPath("$.data.totalCount", is(1)));

        mockMvc.perform(get("/api/v1/companies/{slug}", approvedCompany.getSlug()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.name", is(approvedCompany.getName())))
                .andExpect(jsonPath("$.data.teamPhotoUrls[0]", is("https://cdn.example.com/1.png")))
                .andExpect(jsonPath("$.data.companyBranches[0].city", is("Ho Chi Minh")));

        mockMvc.perform(get("/api/v1/companies/non-existent-slug"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.errorCode", is("NOT_FOUND")));
    }

    @Test
    void candidateCvBuilderCrud() throws Exception {
        // Create CV
        MvcResult created = mockMvc.perform(post("/api/v1/candidate/cvs")
                        .with(authentication(auth(candidateUser)))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "name": "Java Backend CV",
                                  "templateId": "one-column-basic-1",
                                  "sections": [{"type": "summary", "title": "Summary"}],
                                  "style": {"primaryColor": "#2563eb"}
                                }
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success", is(true)))
                .andExpect(jsonPath("$.data.name", is("Java Backend CV")))
                .andExpect(jsonPath("$.data.sections[0].type", is("summary")))
                .andExpect(jsonPath("$.data.style.primaryColor", is("#2563eb")))
                .andReturn();

        String cvId = com.jayway.jsonpath.JsonPath.read(created.getResponse().getContentAsString(), "$.data.id");

        // List CVs
        mockMvc.perform(get("/api/v1/candidate/cvs").with(authentication(auth(candidateUser))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data", hasSize(1)));

        // Get CV by ID
        mockMvc.perform(get("/api/v1/candidate/cvs/{cvId}", cvId).with(authentication(auth(candidateUser))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.id", is(cvId)));

        // Another candidate cannot access -> 401
        mockMvc.perform(get("/api/v1/candidate/cvs/{cvId}", cvId).with(authentication(auth(otherCandidate))))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.errorCode", is("UNAUTHORIZED")));

        // Update CV
        mockMvc.perform(put("/api/v1/candidate/cvs/{cvId}", cvId)
                        .with(authentication(auth(candidateUser)))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "name": "Updated CV",
                                  "templateId": "two-column-modern",
                                  "sections": [],
                                  "style": {}
                                }
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.name", is("Updated CV")))
                .andExpect(jsonPath("$.data.templateId", is("two-column-modern")));

        // Delete CV
        mockMvc.perform(delete("/api/v1/candidate/cvs/{cvId}", cvId).with(authentication(auth(candidateUser))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data", nullValue()));

        // Get deleted CV -> 404
        mockMvc.perform(get("/api/v1/candidate/cvs/{cvId}", cvId).with(authentication(auth(candidateUser))))
                .andExpect(status().isNotFound());
    }

    @Test
    void hrJobAndTaxonomyAndPublicJobAndFollowingAndRecruitmentCrud() throws Exception {
        // Taxonomy
        mockMvc.perform(get("/api/v1/categories"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(greaterThanOrEqualTo(1))));

        mockMvc.perform(get("/api/v1/experienceLevels"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data", hasSize(greaterThanOrEqualTo(1))));

        // Create HR Job (currency=1 -> Vnd)
        String createJobJson = String.format("""
                {
                  "name": "Senior Java Engineer",
                  "education": ["Bachelor CS"],
                  "salaryMin": 30000000,
                  "salaryMax": 50000000,
                  "currency": 1,
                  "isNegotiable": false,
                  "jobWorkType": "Hybrid",
                  "experiedDate": "2027-12-31",
                  "category": "%s",
                  "subCategory": "%s",
                  "branch": "%s",
                  "experienceLevels": ["%s"],
                  "experienceRequirement": "3+ years",
                  "requiredSkills": ["Java", "Spring Boot"],
                  "preferredSkills": ["PostgreSQL"],
                  "niceToHave": ["Docker"],
                  "responsibilities": "Build APIs",
                  "requirements": "Strong Java",
                  "benefits": "13th month"
                }
                """, category.getId(), subcategory.getId(), branch.getId(), level.getId());

        MvcResult jobCreateRes = mockMvc.perform(post("/api/v1/hr/jobs")
                        .with(authentication(auth(hrUser)))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(createJobJson))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.status", is(201)))
                .andExpect(jsonPath("$.message", is("Tạo tin tuyển dụng thành công")))
                .andReturn();

        String locationHeader = jobCreateRes.getResponse().getHeader("Location");
        UUID jobId = UUID.fromString(locationHeader.substring(locationHeader.lastIndexOf('/') + 1));

        // Get HR job list, options, detail
        mockMvc.perform(get("/api/v1/hr/jobs").with(authentication(auth(hrUser))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.items[0].id", is(jobId.toString())))
                .andExpect(jsonPath("$.data.items[0].status", is("Open")));

        mockMvc.perform(get("/api/v1/hr/jobs/options").with(authentication(auth(hrUser))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data[0].id", is(jobId.toString())));

        mockMvc.perform(get("/api/v1/hr/jobs/{uid}", jobId).with(authentication(auth(hrUser))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.name", is("Senior Java Engineer")))
                .andExpect(jsonPath("$.data.currency", is(1)))
                .andExpect(jsonPath("$.data.jobWorkType", is("Hybrid")));

        // Update HR job
        mockMvc.perform(put("/api/v1/hr/jobs/{uid}", jobId)
                        .with(authentication(auth(hrUser)))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(createJobJson.replace("Senior Java Engineer", "Staff Java Engineer")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.message", is("Cập nhật tin tuyển dụng thành công")));

        // Invalid score weights (sum != 1.0) -> 400
        mockMvc.perform(patch("/api/v1/hr/jobs/{uid}/score-weights", jobId)
                        .with(authentication(auth(hrUser)))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"semantic":0.5,"skills":0.5,"experience":0.5,"education":0,"location":0}
                                """))
                .andExpect(status().isBadRequest());

        // Valid score weights
        mockMvc.perform(patch("/api/v1/hr/jobs/{uid}/score-weights", jobId)
                        .with(authentication(auth(hrUser)))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"semantic":0.3,"skills":0.3,"experience":0.2,"education":0.1,"location":0.1}
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.scoreWeights.semantic", is(0.3)));

        // Public Job endpoints
        Job createdJob = jobRepository.findById(jobId).orElseThrow();
        mockMvc.perform(get("/api/v1/jobs/top"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data[0].slug", notNullValue()));

        mockMvc.perform(get("/api/v1/jobs/filter-options"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.categories", hasSize(greaterThanOrEqualTo(1))));

        mockMvc.perform(get("/api/v1/jobs").param("search", "Staff Java"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.items[0].id", is(jobId.toString())));

        mockMvc.perform(get("/api/v1/jobs/{slug}", createdJob.getSlug()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.title", is("Staff Java Engineer")));

        mockMvc.perform(get("/api/v1/jobs/{jobId}/suggestions", jobId))
                .andExpect(status().isOk());

        // Following job & company
        mockMvc.perform(post("/api/v1/candidate/following/jobs/{jobId}", jobId)
                        .with(authentication(auth(candidateUser))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.isLiked", is(true)));

        mockMvc.perform(get("/api/v1/candidate/following/jobs/liked-status")
                        .param("jobIds", jobId.toString())
                        .with(authentication(auth(candidateUser))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.likedJobIds[0]", is(jobId.toString())));

        mockMvc.perform(get("/api/v1/candidate/following/jobs")
                        .with(authentication(auth(candidateUser))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data", hasSize(1)));

        mockMvc.perform(post("/api/v1/candidate/following/companies/{companyId}", approvedCompany.getId())
                        .with(authentication(auth(candidateUser))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.isLiked", is(true)));

        mockMvc.perform(get("/api/v1/candidate/following/companies/liked-status")
                        .param("companyIds", approvedCompany.getId().toString())
                        .with(authentication(auth(candidateUser))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.likedCompanyIds[0]", is(approvedCompany.getId().toString())));

        // Resume + Application + HR Recruitment + HR Talent Search
        Resume resume = resumeRepository.save(Resume.builder()
                .user(candidateUser)
                .fileName("resume.pdf")
                .fileUrl("https://cdn.example.com/resume.pdf")
                .isPublic(true)
                .parsedCv("""
                        {
                          "name": "C. One",
                          "is_resume": true,
                          "summary": "Java dev",
                          "skills": ["Java", "Spring Boot"],
                          "languages": ["English"],
                          "candidate_location": {"raw_address": "Ho Chi Minh", "willing_to_relocate": true},
                          "work_experience": [{"role": "Backend Dev", "company": "ABC", "start": "2022-01", "end": "2025-01", "is_current": false, "months": 36, "tech_stack": ["Java"]}],
                          "education": [{"institution": "HCMUT", "degree": "Bachelor", "major": "CS"}]
                        }
                        """)
                .build());

        mockMvc.perform(get("/api/v1/candidate/resumes").with(authentication(auth(candidateUser))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data[0].isResume", is(true)));

        mockMvc.perform(patch("/api/v1/candidate/resumes/{id}/status", resume.getId())
                        .with(authentication(auth(candidateUser)))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"isLookingForJob\": false}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.isLookingForJob", is(false)));

        mockMvc.perform(patch("/api/v1/candidate/resumes/{id}/public", resume.getId())
                        .with(authentication(auth(candidateUser))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.isLookingForJob", is(true)));

        // HR Talent Search
        mockMvc.perform(get("/api/v1/hr/talent-search")
                        .param("skills", "Java")
                        .param("minYears", "1")
                        .with(authentication(auth(hrUser))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.items[0].resumeId", is(resume.getId().toString())));

        mockMvc.perform(get("/api/v1/hr/talent-search/{resumeId}", resume.getId())
                        .with(authentication(auth(hrUser))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.email", is(candidateUser.getEmail())));

        mockMvc.perform(post("/api/v1/hr/talent-search/{resumeId}/save", resume.getId())
                        .with(authentication(auth(hrUser))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.isSaved", is(true)));

        mockMvc.perform(put("/api/v1/hr/talent-search/{resumeId}/note", resume.getId())
                        .with(authentication(auth(hrUser)))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"note\": \"Strong Java candidate\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.note", is("Strong Java candidate")));

        mockMvc.perform(get("/api/v1/hr/talent-search/saved")
                        .with(authentication(auth(hrUser))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.items[0].isAvailable", is(true)));

        // Application status before applying -> NotApplied
        mockMvc.perform(get("/api/v1/candidate/applications/{jobId}/status", jobId)
                        .with(authentication(auth(candidateUser))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.status", is("NotApplied")));

        // Seed pending application
        Application app = applicationRepository.save(Application.builder()
                .job(createdJob)
                .resume(resume)
                .name(candidateUser.getName())
                .email(candidateUser.getEmail())
                .phone("0901234567")
                .appliedAt(Instant.now().minus(1, ChronoUnit.HOURS))
                .build());

        mockMvc.perform(get("/api/v1/jobs/applications/me").with(authentication(auth(candidateUser))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data", hasSize(1)));

        mockMvc.perform(get("/api/v1/hr/jobs/application-summary").with(authentication(auth(hrUser))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.items[0].applicationCount", is(1)));

        mockMvc.perform(get("/api/v1/hr/jobs/{jobId}/candidates", jobId).with(authentication(auth(hrUser))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.items[0].applicationId", is(app.getId().toString())));

        mockMvc.perform(get("/api/v1/hr/applications/{id}", app.getId()).with(authentication(auth(hrUser))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.applicationId", is(app.getId().toString())));

        // Withdraw pending application
        mockMvc.perform(delete("/api/v1/candidate/applications/{id}", app.getId())
                        .with(authentication(auth(candidateUser))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.message", is("Rút đơn ứng tuyển thành công")));

        // Delete resume (no longer in application)
        mockMvc.perform(delete("/api/v1/candidate/resumes/{id}", resume.getId())
                        .with(authentication(auth(candidateUser))))
                .andExpect(status().isOk());

        // Close HR job
        mockMvc.perform(patch("/api/v1/hr/jobs/{uid}/close", jobId)
                        .with(authentication(auth(hrUser))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.message", is("Đóng tin tuyển dụng thành công")));
    }
}
