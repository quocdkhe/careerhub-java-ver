package id.vn.quocdk.careerhub.service.impl;

import com.fasterxml.jackson.databind.ObjectMapper;
import id.vn.quocdk.careerhub.dto.response.CompanyBranchResponse;
import id.vn.quocdk.careerhub.dto.response.JobCardResponse;
import id.vn.quocdk.careerhub.dto.response.JobDetailsResponse;
import id.vn.quocdk.careerhub.dto.response.JobFilterOptionsResponse;
import id.vn.quocdk.careerhub.dto.response.PageResponse;
import id.vn.quocdk.careerhub.dto.response.UserApplicationResponse;
import id.vn.quocdk.careerhub.entity.Application;
import id.vn.quocdk.careerhub.entity.Job;
import id.vn.quocdk.careerhub.entity.JobCategory;
import id.vn.quocdk.careerhub.entity.JobLevel;
import id.vn.quocdk.careerhub.entity.JobLevelMapping;
import id.vn.quocdk.careerhub.entity.JobSubcategory;
import id.vn.quocdk.careerhub.repository.ApplicationRepository;
import id.vn.quocdk.careerhub.repository.JobCategoryRepository;
import id.vn.quocdk.careerhub.repository.JobLevelMappingRepository;
import id.vn.quocdk.careerhub.repository.JobLevelRepository;
import id.vn.quocdk.careerhub.repository.JobRepository;
import id.vn.quocdk.careerhub.repository.JobSubcategoryRepository;
import id.vn.quocdk.careerhub.service.JobService;
import id.vn.quocdk.careerhub.util.ApplicationStatusDisplay;
import id.vn.quocdk.careerhub.util.JobSkillsJson;
import id.vn.quocdk.careerhub.util.SalaryFormatter;
import jakarta.persistence.EntityManager;
import jakarta.persistence.TypedQuery;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Instant;
import java.util.Collections;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.NoSuchElementException;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class JobServiceImpl implements JobService {

    private static final BigDecimal VND_PER_USD = new BigDecimal("25000");
    private static final Set<String> VALID_APPLICATION_STATUSES =
            Set.of("Matched", "NotMatched", "Interview", "Offer", "Hired", "Failed");

    private final JobRepository jobRepository;
    private final JobCategoryRepository jobCategoryRepository;
    private final JobSubcategoryRepository jobSubcategoryRepository;
    private final JobLevelRepository jobLevelRepository;
    private final JobLevelMappingRepository jobLevelMappingRepository;
    private final ApplicationRepository applicationRepository;
    private final EntityManager entityManager;
    private final ObjectMapper objectMapper;

    public JobServiceImpl(
            JobRepository jobRepository,
            JobCategoryRepository jobCategoryRepository,
            JobSubcategoryRepository jobSubcategoryRepository,
            JobLevelRepository jobLevelRepository,
            JobLevelMappingRepository jobLevelMappingRepository,
            ApplicationRepository applicationRepository,
            EntityManager entityManager,
            ObjectMapper objectMapper) {
        this.jobRepository = jobRepository;
        this.jobCategoryRepository = jobCategoryRepository;
        this.jobSubcategoryRepository = jobSubcategoryRepository;
        this.jobLevelRepository = jobLevelRepository;
        this.jobLevelMappingRepository = jobLevelMappingRepository;
        this.applicationRepository = applicationRepository;
        this.entityManager = entityManager;
        this.objectMapper = objectMapper;
    }

    @Override
    @Transactional(readOnly = true)
    public List<JobCardResponse> getTopJobs(int limit) {
        if (limit < 1) {
            throw new IllegalArgumentException("Limit must be greater than 0");
        }
        Instant now = Instant.now();
        List<Job> jobs = entityManager.createQuery(
                        """
                        SELECT j FROM Job j
                        JOIN FETCH j.company c
                        LEFT JOIN FETCH j.branch b
                        WHERE c.status = true
                          AND (j.expiredAt IS NULL OR j.expiredAt > :now)
                        ORDER BY j.createdAt DESC
                        """,
                        Job.class)
                .setParameter("now", now)
                .setMaxResults(limit)
                .getResultList();

        Map<UUID, List<String>> levelsMap = loadLevelTitles(jobs);
        return jobs.stream().map(j -> toJobCard(j, levelsMap.getOrDefault(j.getId(), Collections.emptyList()))).toList();
    }

    @Override
    @Transactional(readOnly = true)
    public PageResponse<JobDetailsResponse> getJobs(
            String search,
            String location,
            String companySlug,
            List<String> categorySlugs,
            List<String> subcategorySlugs,
            List<String> levelSlugs,
            List<String> workTypes,
            BigDecimal salaryMin,
            BigDecimal salaryMax,
            Boolean negotiable,
            int page,
            int pageSize) {
        if (page < 1) {
            throw new IllegalArgumentException("Page must be greater than 0");
        }
        if (pageSize < 1) {
            throw new IllegalArgumentException("Page size must be greater than 0");
        }

        Instant now = Instant.now();
        StringBuilder where = new StringBuilder(
                " WHERE c.status = true AND (j.expiredAt IS NULL OR j.expiredAt > :now)");
        Map<String, Object> params = new HashMap<>();
        params.put("now", now);

        if (search != null && !search.isBlank()) {
            where.append(" AND LOWER(j.title) LIKE LOWER(CONCAT('%', :search, '%'))");
            params.put("search", search.trim());
        }
        if (location != null && !location.isBlank()) {
            where.append(" AND b IS NOT NULL AND LOWER(b.city) LIKE LOWER(CONCAT('%', :location, '%'))");
            params.put("location", location.trim());
        }
        if (companySlug != null && !companySlug.isBlank()) {
            where.append(" AND c.slug = :companySlug");
            params.put("companySlug", companySlug);
        }
        if (categorySlugs != null && !categorySlugs.isEmpty()) {
            where.append(" AND s IS NOT NULL AND s.category.slug IN :categorySlugs");
            params.put("categorySlugs", categorySlugs);
        }
        if (subcategorySlugs != null && !subcategorySlugs.isEmpty()) {
            where.append(" AND s IS NOT NULL AND s.slug IN :subcategorySlugs");
            params.put("subcategorySlugs", subcategorySlugs);
        }
        if (levelSlugs != null && !levelSlugs.isEmpty()) {
            where.append(
                    " AND EXISTS (SELECT 1 FROM JobLevelMapping m WHERE m.id.jobId = j.id AND m.level.slug IN :levelSlugs)");
            params.put("levelSlugs", levelSlugs);
        }
        if (workTypes != null && !workTypes.isEmpty()) {
            where.append(" AND j.workType IN :workTypes");
            params.put("workTypes", workTypes);
        }
        if (salaryMin != null && salaryMax != null) {
            BigDecimal usdMin = salaryMin.divide(VND_PER_USD, 2, RoundingMode.HALF_UP);
            BigDecimal usdMax = salaryMax.divide(VND_PER_USD, 2, RoundingMode.HALF_UP);
            boolean includeNegotiable = !Boolean.FALSE.equals(negotiable);
            where.append("""
                     AND ((j.currency = 'Vnd' AND (j.salaryMax IS NULL OR j.salaryMax >= :salaryMin) AND (j.salaryMin IS NULL OR j.salaryMin <= :salaryMax))
                       OR (j.currency = 'Usd' AND (j.salaryMax IS NULL OR j.salaryMax >= :usdMin) AND (j.salaryMin IS NULL OR j.salaryMin <= :usdMax))""");
            if (includeNegotiable) {
                where.append(" OR j.isNegotiable = true");
            }
            where.append(")");
            params.put("salaryMin", salaryMin);
            params.put("salaryMax", salaryMax);
            params.put("usdMin", usdMin);
            params.put("usdMax", usdMax);
        } else if (Boolean.FALSE.equals(negotiable)) {
            where.append(" AND j.isNegotiable = false");
        }

        String countJpql = "SELECT COUNT(j.id) FROM Job j JOIN j.company c LEFT JOIN j.branch b LEFT JOIN j.subcategory s"
                + where;
        TypedQuery<Long> countQuery = entityManager.createQuery(countJpql, Long.class);
        params.forEach(countQuery::setParameter);
        long totalCount = countQuery.getSingleResult();

        String dataJpql = """
                SELECT j FROM Job j
                JOIN FETCH j.company c
                LEFT JOIN FETCH j.branch b
                LEFT JOIN FETCH j.subcategory s
                """ + where + " ORDER BY j.createdAt DESC, j.id DESC";
        TypedQuery<Job> dataQuery = entityManager.createQuery(dataJpql, Job.class);
        params.forEach(dataQuery::setParameter);
        dataQuery.setFirstResult((page - 1) * pageSize);
        dataQuery.setMaxResults(pageSize);

        List<Job> items = dataQuery.getResultList();
        Map<UUID, List<String>> levelsMap = loadLevelTitles(items);

        return new PageResponse<>(
                items.stream()
                        .map(j -> toJobDetails(j, levelsMap.getOrDefault(j.getId(), Collections.emptyList())))
                        .toList(),
                page,
                pageSize,
                totalCount);
    }

    @Override
    @Transactional(readOnly = true)
    public JobDetailsResponse getJobBySlug(String slug) {
        Instant now = Instant.now();
        List<Job> results = entityManager.createQuery(
                        """
                        SELECT j FROM Job j
                        JOIN FETCH j.company c
                        LEFT JOIN FETCH j.branch b
                        LEFT JOIN FETCH j.subcategory s
                        WHERE j.slug = :slug
                          AND c.status = true
                          AND (j.expiredAt IS NULL OR j.expiredAt > :now)
                        """,
                        Job.class)
                .setParameter("slug", slug)
                .setParameter("now", now)
                .setMaxResults(1)
                .getResultList();
        if (results.isEmpty()) {
            throw new NoSuchElementException("Job not found");
        }
        Job job = results.get(0);
        List<String> levels = jobLevelMappingRepository.findByJobIdWithLevel(job.getId()).stream()
                .map(m -> m.getLevel().getTitle() != null ? m.getLevel().getTitle() : "")
                .toList();
        return toJobDetails(job, levels);
    }

    @Override
    @Transactional(readOnly = true)
    public List<JobCardResponse> getJobSuggestions(UUID jobId, int limit) {
        if (limit < 1) {
            throw new IllegalArgumentException("Limit must be greater than 0");
        }
        Instant now = Instant.now();
        List<Job> sourceList = entityManager.createQuery(
                        """
                        SELECT j FROM Job j
                        JOIN FETCH j.company c
                        WHERE j.id = :jobId
                          AND c.status = true
                          AND (j.expiredAt IS NULL OR j.expiredAt > :now)
                        """,
                        Job.class)
                .setParameter("jobId", jobId)
                .setParameter("now", now)
                .setMaxResults(1)
                .getResultList();

        if (sourceList.isEmpty()) {
            throw new NoSuchElementException("Job not found");
        }
        Job source = sourceList.get(0);
        UUID subId = source.getSubcategory() != null ? source.getSubcategory().getId() : null;
        List<UUID> sourceLevelIds = jobLevelMappingRepository.findByJobIdWithLevel(jobId).stream()
                .map(m -> m.getLevel().getId())
                .toList();

        if (subId == null && sourceLevelIds.isEmpty()) {
            return Collections.emptyList();
        }

        StringBuilder jpql = new StringBuilder("""
                SELECT j FROM Job j
                JOIN FETCH j.company c
                LEFT JOIN FETCH j.branch b
                WHERE j.id <> :jobId
                  AND c.status = true
                  AND (j.expiredAt IS NULL OR j.expiredAt > :now)
                """);
        if (subId != null && !sourceLevelIds.isEmpty()) {
            jpql.append(
                    " AND (j.subcategory.id = :subId OR EXISTS (SELECT 1 FROM JobLevelMapping m WHERE m.id.jobId = j.id AND m.id.levelId IN :levelIds))");
        } else if (subId != null) {
            jpql.append(" AND j.subcategory.id = :subId");
        } else {
            jpql.append(
                    " AND EXISTS (SELECT 1 FROM JobLevelMapping m WHERE m.id.jobId = j.id AND m.id.levelId IN :levelIds)");
        }
        if (subId != null) {
            jpql.append(" ORDER BY CASE WHEN j.subcategory.id = :subId THEN 0 ELSE 1 END, j.createdAt DESC");
        } else {
            jpql.append(" ORDER BY j.createdAt DESC");
        }

        TypedQuery<Job> query = entityManager.createQuery(jpql.toString(), Job.class)
                .setParameter("jobId", jobId)
                .setParameter("now", now)
                .setMaxResults(limit);
        if (subId != null) {
            query.setParameter("subId", subId);
        }
        if (!sourceLevelIds.isEmpty()) {
            query.setParameter("levelIds", sourceLevelIds);
        }

        List<Job> suggestions = query.getResultList();
        Map<UUID, List<String>> levelsMap = loadLevelTitles(suggestions);
        return suggestions.stream()
                .map(j -> toJobCard(j, levelsMap.getOrDefault(j.getId(), Collections.emptyList())))
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public JobFilterOptionsResponse getFilterOptions() {
        List<JobCategory> categories = jobCategoryRepository.findAllByOrderByNameAsc();
        Map<UUID, List<JobSubcategory>> subMap = jobSubcategoryRepository.findAllByOrderByNameAsc().stream()
                .collect(Collectors.groupingBy(s -> s.getCategory().getId()));
        List<JobLevel> levels = jobLevelRepository.findAllByOrderByTitleAsc();

        List<String> workTypes = entityManager.createQuery(
                        "SELECT DISTINCT j.workType FROM Job j WHERE j.workType IS NOT NULL AND j.company.status = true",
                        String.class)
                .getResultList();

        List<String> locations = entityManager.createQuery(
                        "SELECT DISTINCT b.city FROM CompanyBranch b WHERE b.city IS NOT NULL AND b.company.status = true ORDER BY b.city ASC",
                        String.class)
                .getResultList();

        return JobFilterOptionsResponse.builder()
                .categories(categories.stream()
                        .map(c -> JobFilterOptionsResponse.CategoryOptionDto.builder()
                                .name(c.getName() != null ? c.getName() : "")
                                .slug(c.getSlug() != null ? c.getSlug() : "")
                                .subcategories(subMap.getOrDefault(c.getId(), Collections.emptyList()).stream()
                                        .map(s -> JobFilterOptionsResponse.SubcategoryOptionDto.builder()
                                                .name(s.getName() != null ? s.getName() : "")
                                                .slug(s.getSlug() != null ? s.getSlug() : "")
                                                .build())
                                        .toList())
                                .build())
                        .toList())
                .levels(levels.stream()
                        .map(l -> JobFilterOptionsResponse.LevelOptionDto.builder()
                                .name(l.getTitle() != null ? l.getTitle() : "")
                                .slug(l.getSlug() != null ? l.getSlug() : "")
                                .build())
                        .toList())
                .workTypes(workTypes)
                .locations(locations)
                .build();
    }

    @Override
    @Transactional(readOnly = true)
    public List<UserApplicationResponse> getUserApplications(UUID userId, String status) {
        String normalizedStatus = null;
        if (status != null && !status.isBlank()) {
            normalizedStatus = VALID_APPLICATION_STATUSES.stream()
                    .filter(s -> s.equalsIgnoreCase(status.trim()))
                    .findFirst()
                    .orElseThrow(() -> new IllegalArgumentException("Invalid application status"));
        }

        List<Application> apps = applicationRepository.findByCandidateUserIdAndStatus(userId, normalizedStatus);
        return apps.stream()
                .map(a -> UserApplicationResponse.builder()
                        .id(a.getId())
                        .title(a.getJob().getTitle())
                        .companyId(a.getJob().getCompany().getId())
                        .companyName(a.getJob().getCompany().getName() != null ? a.getJob().getCompany().getName() : "")
                        .logoUrl(a.getJob().getCompany().getLogoUrl())
                        .appliedAt(a.getAppliedAt())
                        .cvName(a.getResume() != null ? a.getResume().getFileName() : null)
                        .status(ApplicationStatusDisplay.forCandidate(a.getStatus()))
                        .slug(a.getJob().getSlug() != null ? a.getJob().getSlug() : "")
                        .cvId(a.getResume() != null ? a.getResume().getId() : null)
                        .cvUrl(a.getResume() != null ? a.getResume().getFileUrl() : null)
                        .build())
                .toList();
    }

    private Map<UUID, List<String>> loadLevelTitles(List<Job> jobs) {
        if (jobs.isEmpty()) {
            return Collections.emptyMap();
        }
        List<UUID> jobIds = jobs.stream().map(Job::getId).toList();
        return jobLevelMappingRepository.findByJobIdsWithLevel(jobIds).stream()
                .collect(Collectors.groupingBy(
                        m -> m.getId().getJobId(),
                        Collectors.mapping(
                                m -> m.getLevel().getTitle() != null ? m.getLevel().getTitle() : "",
                                Collectors.toList())));
    }

    private JobCardResponse toJobCard(Job job, List<String> levelTitles) {
        return JobCardResponse.builder()
                .id(job.getId())
                .title(job.getTitle())
                .companyName(job.getCompany().getName() != null ? job.getCompany().getName() : "")
                .companySlug(job.getCompany().getSlug())
                .companyImage(job.getCompany().getLogoUrl())
                .salaryRange(SalaryFormatter.formatSalaryRange(
                        job.getSalaryMin(), job.getSalaryMax(), job.getCurrency(), job.isNegotiable()))
                .experienceRequirement(job.getExperienceRequirement())
                .workType(job.getWorkType())
                .expiredAt(job.getExpiredAt())
                .requiredSkills(JobSkillsJson.read(objectMapper, job.getTags()).requiredSkills())
                .slug(job.getSlug())
                .city(job.getBranch() != null && job.getBranch().getCity() != null ? job.getBranch().getCity() : "")
                .jobLevels(levelTitles)
                .build();
    }

    private JobDetailsResponse toJobDetails(Job job, List<String> levelTitles) {
        JobSkillsJson.JobSkills skills = JobSkillsJson.read(objectMapper, job.getTags());
        return JobDetailsResponse.builder()
                .id(job.getId())
                .title(job.getTitle())
                .companyName(job.getCompany().getName() != null ? job.getCompany().getName() : "")
                .companySlug(job.getCompany().getSlug())
                .companyImage(job.getCompany().getLogoUrl())
                .salaryRange(SalaryFormatter.formatSalaryRange(
                        job.getSalaryMin(), job.getSalaryMax(), job.getCurrency(), job.isNegotiable()))
                .experienceRequirement(job.getExperienceRequirement())
                .workType(job.getWorkType())
                .expiredAt(job.getExpiredAt())
                .requiredSkills(skills.requiredSkills())
                .preferredSkills(skills.preferredSkills())
                .niceToHave(skills.niceToHave())
                .slug(job.getSlug())
                .city(job.getBranch() != null && job.getBranch().getCity() != null ? job.getBranch().getCity() : "")
                .jobLevels(levelTitles)
                .companyId(job.getCompany().getId())
                .branchId(job.getBranch() != null ? job.getBranch().getId() : null)
                .subcategoryId(job.getSubcategory() != null ? job.getSubcategory().getId() : null)
                .subcategorySlug(job.getSubcategory() != null ? job.getSubcategory().getSlug() : null)
                .applicants(0)
                .responsibilities(job.getResponsibilities())
                .requirements(job.getRequirements())
                .benefits(job.getBenefits())
                .branch(job.getBranch() != null ? CompanyBranchResponse.from(job.getBranch()) : null)
                .build();
    }
}
