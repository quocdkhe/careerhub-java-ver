package id.vn.quocdk.careerhub.service.impl;

import com.fasterxml.jackson.databind.ObjectMapper;
import id.vn.quocdk.careerhub.constant.JobCurrency;
import id.vn.quocdk.careerhub.constant.JobStatus;
import id.vn.quocdk.careerhub.constant.JobWorkType;
import id.vn.quocdk.careerhub.dto.request.CreateJobRequest;
import id.vn.quocdk.careerhub.dto.request.ScoreWeightsDto;
import id.vn.quocdk.careerhub.dto.response.CategoryResponse;
import id.vn.quocdk.careerhub.dto.response.ExperienceLevelResponse;
import id.vn.quocdk.careerhub.dto.response.HrJobOptionResponse;
import id.vn.quocdk.careerhub.dto.response.JobDetailResponse;
import id.vn.quocdk.careerhub.dto.response.JobPostingResponse;
import id.vn.quocdk.careerhub.dto.response.PageResponse;
import id.vn.quocdk.careerhub.dto.response.ScoreWeightsUpdateResultResponse;
import id.vn.quocdk.careerhub.dto.response.SubcategoryResponse;
import id.vn.quocdk.careerhub.entity.CompanyBranch;
import id.vn.quocdk.careerhub.entity.Job;
import id.vn.quocdk.careerhub.entity.JobCategory;
import id.vn.quocdk.careerhub.entity.JobLevel;
import id.vn.quocdk.careerhub.entity.JobLevelMapping;
import id.vn.quocdk.careerhub.entity.JobSubcategory;
import id.vn.quocdk.careerhub.entity.User;
import id.vn.quocdk.careerhub.exception.UnauthorizedAccessException;
import id.vn.quocdk.careerhub.messaging.AiCommandOutboxService;
import id.vn.quocdk.careerhub.repository.CompanyBranchRepository;
import id.vn.quocdk.careerhub.repository.JobCategoryRepository;
import id.vn.quocdk.careerhub.repository.JobLevelMappingRepository;
import id.vn.quocdk.careerhub.repository.JobLevelRepository;
import id.vn.quocdk.careerhub.repository.JobRepository;
import id.vn.quocdk.careerhub.repository.JobSubcategoryRepository;
import id.vn.quocdk.careerhub.repository.UserRepository;
import id.vn.quocdk.careerhub.service.HrJobService;
import id.vn.quocdk.careerhub.util.JobSkillsJson;
import id.vn.quocdk.careerhub.util.SalaryFormatter;
import id.vn.quocdk.careerhub.util.SlugGenerator;
import jakarta.persistence.EntityManager;
import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.time.ZoneOffset;
import java.time.format.DateTimeFormatter;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.Collections;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.NoSuchElementException;
import java.util.UUID;
import java.util.stream.Collectors;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.util.HtmlUtils;

@Service
public class HrJobServiceImpl implements HrJobService {

    private static final int JOB_OPTIONS_LIMIT = 200;
    private static final UUID EMPTY_UUID = new UUID(0L, 0L);
    private static final String DEFAULT_SCORE_WEIGHTS_JSON = """
            {"semantic":0.30,"skills":0.30,"experience":0.25,"education":0.10,"location":0.05}""";

    private final JobRepository jobRepository;
    private final UserRepository userRepository;
    private final JobCategoryRepository jobCategoryRepository;
    private final JobSubcategoryRepository jobSubcategoryRepository;
    private final CompanyBranchRepository companyBranchRepository;
    private final JobLevelRepository jobLevelRepository;
    private final JobLevelMappingRepository jobLevelMappingRepository;
    private final EntityManager entityManager;
    private final ObjectMapper objectMapper;
    private final AiCommandOutboxService aiCommandOutboxService;

    public HrJobServiceImpl(
            JobRepository jobRepository,
            UserRepository userRepository,
            JobCategoryRepository jobCategoryRepository,
            JobSubcategoryRepository jobSubcategoryRepository,
            CompanyBranchRepository companyBranchRepository,
            JobLevelRepository jobLevelRepository,
            JobLevelMappingRepository jobLevelMappingRepository,
            EntityManager entityManager,
            ObjectMapper objectMapper,
            AiCommandOutboxService aiCommandOutboxService) {
        this.jobRepository = jobRepository;
        this.userRepository = userRepository;
        this.jobCategoryRepository = jobCategoryRepository;
        this.jobSubcategoryRepository = jobSubcategoryRepository;
        this.companyBranchRepository = companyBranchRepository;
        this.jobLevelRepository = jobLevelRepository;
        this.jobLevelMappingRepository = jobLevelMappingRepository;
        this.entityManager = entityManager;
        this.objectMapper = objectMapper;
        this.aiCommandOutboxService = aiCommandOutboxService;
    }

    @Override
    @Transactional(readOnly = true)
    public List<HrJobOptionResponse> getJobOptions(UUID userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new NoSuchElementException("Không tìm thấy người dùng"));
        if (user.getCompany() == null) {
            throw new UnauthorizedAccessException("Tài khoản HR chưa được liên kết với công ty");
        }
        return jobRepository.findOptionsByCompanyId(user.getCompany().getId(), PageRequest.of(0, JOB_OPTIONS_LIMIT))
                .stream()
                .map(j -> new HrJobOptionResponse(j.getId(), j.getTitle()))
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public PageResponse<JobPostingResponse> getJobs(
            UUID userId, String search, JobStatus status, int page, int pageSize) {
        if (page < 1) {
            throw new IllegalArgumentException("Page must be greater than 0");
        }
        if (pageSize < 1) {
            throw new IllegalArgumentException("Page size must be greater than 0");
        }

        User user = requireHrWithCompany(userId);
        Instant now = Instant.now();
        String trimmedSearch = (search == null || search.isBlank()) ? null : search.trim();
        String statusStr = status != null ? status.name() : null;

        Page<Job> result = jobRepository.findHrJobs(
                user.getCompany().getId(), trimmedSearch, statusStr, now, PageRequest.of(page - 1, pageSize));
        List<Job> jobs = result.getContent();
        Map<UUID, Integer> applicantCounts = countApplicantsByJob(jobs);

        List<JobPostingResponse> items = jobs.stream()
                .map(job -> {
                    JobStatus derivedStatus = (job.getExpiredAt() == null || job.getExpiredAt().isAfter(now))
                            ? JobStatus.Open
                            : JobStatus.Closed;
                    return JobPostingResponse.builder()
                            .id(job.getId())
                            .title(job.getTitle())
                            .slug(job.getSlug())
                            .createdAt(job.getCreatedAt())
                            .expiredAt(job.getExpiredAt())
                            .updatedAt(job.getUpdatedAt())
                            .status(derivedStatus)
                            .applicantCount(applicantCounts.getOrDefault(job.getId(), 0))
                            .branchName(job.getBranch() != null ? job.getBranch().getName() : null)
                            .salaryRange(SalaryFormatter.formatSalaryRange(
                                    job.getSalaryMin(), job.getSalaryMax(), job.getCurrency(), job.isNegotiable()))
                            .tags(JobSkillsJson.read(objectMapper, job.getTags()).requiredSkills())
                            .build();
                })
                .toList();

        return new PageResponse<>(items, page, pageSize, result.getTotalElements());
    }

    @Override
    @Transactional(readOnly = true)
    public JobDetailResponse getJobDetailsById(UUID uid) {
        Job job = jobRepository.findDetailById(uid)
                .orElseThrow(() -> new NoSuchElementException("Job not found"));
        List<UUID> levelIds = jobLevelMappingRepository.findByJobIdWithLevel(uid).stream()
                .map(m -> m.getLevel().getId())
                .toList();

        JobSkillsJson.JobSkills skills = JobSkillsJson.read(objectMapper, job.getTags());
        String expiredStr = job.getExpiredAt() != null
                ? DateTimeFormatter.ISO_LOCAL_DATE.withZone(ZoneOffset.UTC).format(job.getExpiredAt())
                : null;

        return JobDetailResponse.builder()
                .id(job.getId())
                .name(job.getTitle())
                .education(JobSkillsJson.readStringList(objectMapper, job.getEducation()))
                .salaryMin(job.getSalaryMin())
                .salaryMax(job.getSalaryMax())
                .currency(JobCurrency.fromDb(job.getCurrency()))
                .isNegotiable(job.isNegotiable())
                .jobWorkType(job.getWorkType() != null ? JobWorkType.valueOf(job.getWorkType()) : null)
                .experiedDate(expiredStr)
                .category(job.getSubcategory() != null && job.getSubcategory().getCategory() != null
                        ? job.getSubcategory().getCategory().getId()
                        : EMPTY_UUID)
                .subCategory(job.getSubcategory() != null ? job.getSubcategory().getId() : EMPTY_UUID)
                .branch(job.getBranch() != null ? job.getBranch().getId() : EMPTY_UUID)
                .experienceLevels(levelIds)
                .experienceRequirement(job.getExperienceRequirement())
                .requiredSkills(skills.requiredSkills())
                .preferredSkills(skills.preferredSkills())
                .niceToHave(skills.niceToHave())
                .requirements(job.getRequirements())
                .responsibilities(job.getResponsibilities())
                .benefits(job.getBenefits())
                .build();
    }

    @Override
    @Transactional(readOnly = true)
    public List<CategoryResponse> getCategories() {
        List<JobCategory> categories = jobCategoryRepository.findAllByOrderByNameAsc();
        if (categories.isEmpty()) {
            throw new NoSuchElementException("Categories not found");
        }
        Map<UUID, List<SubcategoryResponse>> subMap = jobSubcategoryRepository.findAllByOrderByNameAsc().stream()
                .collect(Collectors.groupingBy(
                        s -> s.getCategory().getId(),
                        Collectors.mapping(
                                s -> new SubcategoryResponse(s.getId().toString(), s.getName()),
                                Collectors.toList())));
        return categories.stream()
                .map(c -> CategoryResponse.builder()
                        .id(c.getId().toString())
                        .name(c.getName())
                        .subcategories(subMap.getOrDefault(c.getId(), Collections.emptyList()))
                        .build())
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<ExperienceLevelResponse> getExperienceLevels() {
        List<JobLevel> levels = jobLevelRepository.findAllByOrderByTitleAsc();
        if (levels.isEmpty()) {
            throw new NoSuchElementException("Experience levels not found");
        }
        return levels.stream()
                .map(l -> new ExperienceLevelResponse(l.getId(), l.getTitle()))
                .toList();
    }

    @Override
    @Transactional
    public UUID createJob(UUID userId, CreateJobRequest request) {
        validateCreateJobRequest(request);
        User user = requireHrWithCompany(userId);
        UUID companyId = user.getCompany().getId();

        JobSubcategory subcategory = jobSubcategoryRepository.findById(request.getSubCategory())
                .filter(s -> s.getCategory().getId().equals(request.getCategory()))
                .orElseThrow(() -> new IllegalArgumentException("Subcategory does not belong to category"));

        CompanyBranch branch = companyBranchRepository.findById(request.getBranch())
                .filter(b -> b.getCompany().getId().equals(companyId))
                .orElseThrow(() -> new NoSuchElementException("Branch not found"));

        List<UUID> distinctLevelIds = request.getExperienceLevels().stream().distinct().toList();
        List<JobLevel> levels = jobLevelRepository.findAllById(distinctLevelIds);
        if (levels.size() != distinctLevelIds.size()) {
            throw new IllegalArgumentException("One or more experience levels are invalid");
        }

        Instant expiredDate = parseExpiredDate(request.getExperiedDate());
        Instant now = Instant.now();

        Job job = Job.builder()
                .company(user.getCompany())
                .branch(branch)
                .subcategory(subcategory)
                .title(request.getName())
                .education(writeJson(normalizeTags(request.getEducation())))
                .salaryMin(request.getSalaryMin())
                .salaryMax(request.getSalaryMax())
                .currency(request.getCurrency() != null ? request.getCurrency().name() : null)
                .isNegotiable(request.isNegotiable())
                .workType(request.getJobWorkType().name())
                .expiredAt(expiredDate)
                .experienceRequirement(request.getExperienceRequirement())
                .tags(JobSkillsJson.serialize(
                        objectMapper,
                        normalizeTags(request.getRequiredSkills()),
                        normalizeTags(request.getPreferredSkills()),
                        normalizeTags(request.getNiceToHave())))
                .responsibilities(request.getResponsibilities())
                .requirements(request.getRequirements())
                .benefits(request.getBenefits())
                .scoreWeights(DEFAULT_SCORE_WEIGHTS_JSON)
                .slug(SlugGenerator.generateSlug(request.getName()) + "-" + now.toEpochMilli())
                .createdBy(userId.toString())
                .updatedBy(userId.toString())
                .build();

        Job saved = jobRepository.save(job);
        saveJobLevels(saved, levels);
        aiCommandOutboxService.enqueueJd(saved.getId(), buildJdText(request, branch));
        return saved.getId();
    }

    @Override
    @Transactional
    public void updateJob(UUID userId, UUID uid, CreateJobRequest request) {
        validateCreateJobRequest(request);
        User user = requireHrWithCompany(userId);
        UUID companyId = user.getCompany().getId();

        Job job = jobRepository.findById(uid)
                .filter(j -> j.getCompany().getId().equals(companyId))
                .orElseThrow(() -> new NoSuchElementException("Job not found"));

        JobSubcategory subcategory = jobSubcategoryRepository.findById(request.getSubCategory())
                .filter(s -> s.getCategory().getId().equals(request.getCategory()))
                .orElseThrow(() -> new IllegalArgumentException("Subcategory does not belong to category"));

        CompanyBranch branch = companyBranchRepository.findById(request.getBranch())
                .filter(b -> b.getCompany().getId().equals(companyId))
                .orElseThrow(() -> new NoSuchElementException("Branch not found"));

        List<UUID> distinctLevelIds = request.getExperienceLevels().stream().distinct().toList();
        List<JobLevel> levels = jobLevelRepository.findAllById(distinctLevelIds);
        if (levels.size() != distinctLevelIds.size()) {
            throw new IllegalArgumentException("One or more experience levels are invalid");
        }

        Instant expiredDate = parseExpiredDate(request.getExperiedDate());
        Instant now = Instant.now();
        boolean shouldUpdateSlug = !request.getName().equals(job.getTitle());

        job.setBranch(branch);
        job.setSubcategory(subcategory);
        job.setTitle(request.getName());
        job.setEducation(writeJson(normalizeTags(request.getEducation())));
        job.setSalaryMin(request.getSalaryMin());
        job.setSalaryMax(request.getSalaryMax());
        job.setCurrency(request.getCurrency() != null ? request.getCurrency().name() : null);
        job.setNegotiable(request.isNegotiable());
        job.setWorkType(request.getJobWorkType().name());
        job.setExpiredAt(expiredDate);
        job.setExperienceRequirement(request.getExperienceRequirement());
        job.setTags(JobSkillsJson.serialize(
                objectMapper,
                normalizeTags(request.getRequiredSkills()),
                normalizeTags(request.getPreferredSkills()),
                normalizeTags(request.getNiceToHave())));
        job.setResponsibilities(request.getResponsibilities());
        job.setRequirements(request.getRequirements());
        job.setBenefits(request.getBenefits());
        job.setUpdatedBy(userId.toString());
        if (shouldUpdateSlug) {
            job.setSlug(SlugGenerator.generateSlug(request.getName()) + "-" + now.toEpochMilli());
        }

        jobRepository.save(job);
        jobLevelMappingRepository.deleteByJobId(uid);
        jobLevelMappingRepository.flush();
        saveJobLevels(job, levels);
        aiCommandOutboxService.enqueueJd(uid, buildJdText(request, branch));
    }

    @Override
    @Transactional
    public void closeJob(UUID userId, UUID uid) {
        User user = requireHrWithCompany(userId);
        Job job = jobRepository.findById(uid)
                .filter(j -> j.getCompany().getId().equals(user.getCompany().getId()))
                .orElseThrow(() -> new NoSuchElementException("Job not found"));

        job.setExpiredAt(Instant.now().minus(1, ChronoUnit.MINUTES));
        job.setUpdatedBy(userId.toString());
        jobRepository.save(job);
    }

    @Override
    @Transactional
    public ScoreWeightsUpdateResultResponse updateScoreWeights(UUID userId, UUID uid, ScoreWeightsDto weights) {
        validateScoreWeights(weights);
        User user = requireHrWithCompany(userId);
        Job job = jobRepository.findById(uid)
                .filter(j -> j.getCompany().getId().equals(user.getCompany().getId()))
                .orElseThrow(() -> new NoSuchElementException("Job not found"));

        job.setScoreWeights(writeJson(weights));
        job.setUpdatedBy(userId.toString());
        jobRepository.save(job);

        return ScoreWeightsUpdateResultResponse.builder()
                .scoreWeights(weights)
                .totalCandidates(0)
                .rescoredCount(0)
                .failedCount(0)
                .build();
    }

    private User requireHrWithCompany(UUID userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new NoSuchElementException("User not found"));
        if (user.getCompany() == null) {
            throw new IllegalStateException("User is not assigned to a company");
        }
        return user;
    }

    private void saveJobLevels(Job job, List<JobLevel> levels) {
        List<JobLevelMapping> mappings = levels.stream()
                .map(level -> JobLevelMapping.builder()
                        .id(new JobLevelMapping.JobLevelMappingId(job.getId(), level.getId()))
                        .job(job)
                        .level(level)
                        .build())
                .toList();
        jobLevelMappingRepository.saveAll(mappings);
    }

    private Map<UUID, Integer> countApplicantsByJob(List<Job> jobs) {
        if (jobs.isEmpty()) {
            return Collections.emptyMap();
        }
        List<UUID> jobIds = jobs.stream().map(Job::getId).toList();
        List<Object[]> rows = entityManager.createQuery(
                        "SELECT a.job.id, COUNT(a.id) FROM Application a WHERE a.job.id IN :ids GROUP BY a.job.id",
                        Object[].class)
                .setParameter("ids", jobIds)
                .getResultList();
        Map<UUID, Integer> counts = new HashMap<>();
        for (Object[] row : rows) {
            counts.put((UUID) row[0], ((Long) row[1]).intValue());
        }
        return counts;
    }

    private void validateCreateJobRequest(CreateJobRequest request) {
        if (request == null) {
            throw new IllegalArgumentException("Request body is required");
        }
        if (request.getName() == null || request.getName().isBlank()) {
            throw new IllegalArgumentException("Job name is required");
        }
        if (request.getJobWorkType() == null) {
            throw new IllegalArgumentException("Job work type is required");
        }
        if (request.getExperiedDate() == null || request.getExperiedDate().isBlank()) {
            throw new IllegalArgumentException("Expired date is required");
        }
        if (request.getCategory() == null || request.getCategory().equals(EMPTY_UUID)) {
            throw new IllegalArgumentException("Category is required");
        }
        if (request.getSubCategory() == null || request.getSubCategory().equals(EMPTY_UUID)) {
            throw new IllegalArgumentException("Subcategory is required");
        }
        if (request.getBranch() == null || request.getBranch().equals(EMPTY_UUID)) {
            throw new IllegalArgumentException("Branch is required");
        }
        if (request.getExperienceLevels() == null || request.getExperienceLevels().isEmpty()) {
            throw new IllegalArgumentException("At least one experience level is required");
        }
        if (request.getExperienceLevels().stream().anyMatch(id -> id == null || id.equals(EMPTY_UUID))) {
            throw new IllegalArgumentException("One or more experience levels are invalid");
        }
    }

    private String buildJdText(CreateJobRequest request, CompanyBranch branch) {
        List<String> parts = new ArrayList<>();
        addJdPart(parts, "Job Title", request.getName());
        if (request.getJobWorkType() != null) {
            addJdPart(parts, "Work Type", request.getJobWorkType().name());
        }
        String location = String.join(", ", normalizeTags(Arrays.asList(branch.getAddress(), branch.getCity())));
        addJdPart(parts, "Location", location);
        addJdPart(parts, "Education", String.join(", ", normalizeTags(request.getEducation())));
        addJdPart(parts, "Required Skills", String.join(", ", normalizeTags(request.getRequiredSkills())));
        addJdPart(parts, "Preferred Skills", String.join(", ", normalizeTags(request.getPreferredSkills())));
        addJdPart(parts, "Nice to Have Skills", String.join(", ", normalizeTags(request.getNiceToHave())));
        addJdPart(parts, "Experience Requirement", request.getExperienceRequirement());
        addJdPart(parts, "Responsibilities", stripHtml(request.getResponsibilities()));
        addJdPart(parts, "Requirements", stripHtml(request.getRequirements()));
        addJdPart(parts, "Benefits", stripHtml(request.getBenefits()));
        return String.join("\n\n", parts);
    }

    private void addJdPart(List<String> parts, String label, String value) {
        if (value == null || value.isBlank()) {
            return;
        }
        parts.add(label + ":\n" + value.trim());
    }

    private String stripHtml(String html) {
        if (html == null || html.isBlank()) {
            return "";
        }
        String text = HtmlUtils.htmlUnescape(html.replaceAll("<[^>]+>", "\n"));
        return text.replaceAll("[ \\t]*\\n[ \\t]*(\\n[ \\t]*)+", "\\n").trim();
    }

    private void validateScoreWeights(ScoreWeightsDto weights) {
        if (weights == null) {
            throw new IllegalArgumentException("Score weights are required");
        }
        List<BigDecimal> values = List.of(
                weights.getSemantic(),
                weights.getSkills(),
                weights.getExperience(),
                weights.getEducation(),
                weights.getLocation());
        for (BigDecimal v : values) {
            if (v == null || v.compareTo(BigDecimal.ZERO) < 0 || v.compareTo(BigDecimal.ONE) > 0) {
                throw new IllegalArgumentException("Mỗi trọng số phải nằm trong khoảng 0 đến 1");
            }
        }
        BigDecimal total = values.stream().reduce(BigDecimal.ZERO, BigDecimal::add);
        if (total.subtract(BigDecimal.ONE).abs().compareTo(new BigDecimal("0.001")) > 0) {
            throw new IllegalArgumentException("Tổng trọng số phải bằng 1.0, hiện tại là " + total);
        }
    }

    private List<String> normalizeTags(List<String> tags) {
        if (tags == null) {
            return Collections.emptyList();
        }
        return tags.stream()
                .filter(t -> t != null && !t.isBlank())
                .map(String::trim)
                .toList();
    }

    private Instant parseExpiredDate(String expiredDate) {
        String trimmed = expiredDate.trim();
        try {
            return LocalDate.parse(trimmed, DateTimeFormatter.ISO_LOCAL_DATE)
                    .atStartOfDay(ZoneOffset.UTC)
                    .toInstant();
        } catch (Exception ignored) {
            // Try full ISO-8601 date-time with offset
        }
        try {
            return OffsetDateTime.parse(trimmed).toInstant();
        } catch (Exception ignored) {
            // Try Instant
        }
        try {
            return Instant.parse(trimmed);
        } catch (Exception e) {
            throw new IllegalArgumentException("Expired date is invalid");
        }
    }

    private String writeJson(Object value) {
        try {
            return objectMapper.writeValueAsString(value);
        } catch (Exception e) {
            throw new IllegalStateException("Failed to serialize JSON", e);
        }
    }
}
