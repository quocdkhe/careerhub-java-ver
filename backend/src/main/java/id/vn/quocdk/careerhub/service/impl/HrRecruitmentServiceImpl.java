package id.vn.quocdk.careerhub.service.impl;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ObjectNode;
import id.vn.quocdk.careerhub.dto.request.ScoreWeightsDto;
import id.vn.quocdk.careerhub.dto.response.ApplicationDetailResponse;
import id.vn.quocdk.careerhub.dto.response.CandidateResponse;
import id.vn.quocdk.careerhub.dto.response.JobItemResponse;
import id.vn.quocdk.careerhub.dto.response.NarrativeResultResponse;
import id.vn.quocdk.careerhub.dto.response.PageResponse;
import id.vn.quocdk.careerhub.entity.Application;
import id.vn.quocdk.careerhub.entity.Job;
import id.vn.quocdk.careerhub.entity.Resume;
import id.vn.quocdk.careerhub.entity.User;
import id.vn.quocdk.careerhub.exception.UnauthorizedAccessException;
import id.vn.quocdk.careerhub.repository.ApplicationRepository;
import id.vn.quocdk.careerhub.repository.JobRepository;
import id.vn.quocdk.careerhub.repository.UserRepository;
import id.vn.quocdk.careerhub.service.AiServiceClient;
import id.vn.quocdk.careerhub.service.HrRecruitmentService;
import id.vn.quocdk.careerhub.service.NotificationService;
import id.vn.quocdk.careerhub.util.ApplicationStatusDisplay;
import jakarta.persistence.EntityManager;
import jakarta.persistence.TypedQuery;
import java.time.Instant;
import java.util.ArrayList;
import java.util.Collections;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.NoSuchElementException;
import java.util.UUID;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class HrRecruitmentServiceImpl implements HrRecruitmentService {

    private static final Logger log = LoggerFactory.getLogger(HrRecruitmentServiceImpl.class);
    private static final List<String> VALID_APPLICATION_STATUSES =
            List.of("Matched", "NotMatched", "Interview", "Offer", "Hired", "Failed");

    private final UserRepository userRepository;
    private final JobRepository jobRepository;
    private final ApplicationRepository applicationRepository;
    private final NotificationService notificationService;
    private final AiServiceClient aiServiceClient;
    private final EntityManager entityManager;
    private final ObjectMapper objectMapper;

    public HrRecruitmentServiceImpl(
            UserRepository userRepository,
            JobRepository jobRepository,
            ApplicationRepository applicationRepository,
            NotificationService notificationService,
            AiServiceClient aiServiceClient,
            EntityManager entityManager,
            ObjectMapper objectMapper) {
        this.userRepository = userRepository;
        this.jobRepository = jobRepository;
        this.applicationRepository = applicationRepository;
        this.notificationService = notificationService;
        this.aiServiceClient = aiServiceClient;
        this.entityManager = entityManager;
        this.objectMapper = objectMapper;
    }

    @Override
    @Transactional(readOnly = true)
    public PageResponse<JobItemResponse> getJobs(
            UUID userId, String search, String status, int page, int pageSize) {
        if (page < 1) {
            throw new IllegalArgumentException("Page must be greater than 0");
        }
        if (pageSize < 1) {
            throw new IllegalArgumentException("Page size must be greater than 0");
        }
        User user = requireHrWithCompany(userId);
        Instant now = Instant.now();
        String trimmedSearch = (search == null || search.isBlank()) ? null : search.trim();
        String normalizedStatus = (status == null || status.isBlank()) ? null : status.trim();

        Page<Job> result = jobRepository.findHrJobs(
                user.getCompany().getId(), trimmedSearch, normalizedStatus, now, PageRequest.of(page - 1, pageSize));
        List<Job> jobs = result.getContent();
        Map<UUID, Integer> appCounts = countApplications(jobs);

        List<JobItemResponse> items = jobs.stream()
                .map(j -> JobItemResponse.builder()
                        .id(j.getId())
                        .title(j.getTitle())
                        .slug(j.getSlug())
                        .applicationCount(appCounts.getOrDefault(j.getId(), 0))
                        .scoreWeights(parseScoreWeights(j.getScoreWeights()))
                        .build())
                .toList();

        return new PageResponse<>(items, page, pageSize, result.getTotalElements());
    }

    @Override
    @Transactional(readOnly = true)
    public PageResponse<CandidateResponse> getCandidates(
            UUID userId, UUID jobId, String status, int page, int pageSize, String sortByScore) {
        if (page < 1) {
            throw new IllegalArgumentException("Page must be greater than 0");
        }
        if (pageSize < 1) {
            throw new IllegalArgumentException("Page size must be greater than 0");
        }
        User user = requireHrWithCompany(userId);
        Job job = jobRepository.findById(jobId)
                .filter(j -> j.getCompany().getId().equals(user.getCompany().getId()))
                .orElseThrow(() -> new NoSuchElementException("Không tìm thấy công việc"));

        StringBuilder where = new StringBuilder(" WHERE a.job.id = :jobId");
        Map<String, Object> params = new HashMap<>();
        params.put("jobId", job.getId());
        if (status != null && !status.isBlank()) {
            if ("Pending".equalsIgnoreCase(status.trim())) {
                where.append(" AND a.status IS NULL");
            } else {
                where.append(" AND a.status = :status");
                params.put("status", status.trim());
            }
        }

        String orderBy = " ORDER BY a.appliedAt DESC";
        if ("desc".equalsIgnoreCase(sortByScore)) {
            orderBy = " ORDER BY CASE WHEN a.matchScore IS NULL THEN 1 ELSE 0 END, a.matchScore DESC, a.appliedAt DESC";
        } else if ("asc".equalsIgnoreCase(sortByScore)) {
            orderBy = " ORDER BY CASE WHEN a.matchScore IS NULL THEN 1 ELSE 0 END, a.matchScore ASC, a.appliedAt DESC";
        }

        TypedQuery<Long> countQ = entityManager.createQuery(
                "SELECT COUNT(a.id) FROM Application a" + where, Long.class);
        params.forEach(countQ::setParameter);
        long totalCount = countQ.getSingleResult();

        TypedQuery<Application> dataQ = entityManager.createQuery(
                "SELECT a FROM Application a LEFT JOIN FETCH a.resume r LEFT JOIN FETCH r.user u" + where + orderBy,
                Application.class);
        params.forEach(dataQ::setParameter);
        dataQ.setFirstResult((page - 1) * pageSize);
        dataQ.setMaxResults(pageSize);

        List<CandidateResponse> items = dataQ.getResultList().stream()
                .map(this::toCandidateResponse)
                .toList();

        return new PageResponse<>(items, page, pageSize, totalCount);
    }

    @Override
    @Transactional(readOnly = true)
    public ApplicationDetailResponse getApplicationDetail(UUID userId, UUID applicationId) {
        User user = requireHrWithCompany(userId);
        Application app = findOwnedApplication(user.getCompany().getId(), applicationId);

        Resume resume = app.getResume();
        JsonNode parsedCv = resume != null ? parseJson(resume.getParsedCv()) : null;
        String location = null;
        String education = null;
        if (parsedCv != null) {
            JsonNode loc = parsedCv.get("candidate_location");
            if (loc != null && loc.has("raw_address") && loc.get("raw_address").isTextual()) {
                location = loc.get("raw_address").asText();
            }
            JsonNode edu = parsedCv.get("education");
            if (edu != null && edu.isArray() && !edu.isEmpty()) {
                JsonNode first = edu.get(0);
                List<String> parts = new ArrayList<>();
                if (first.has("degree") && first.get("degree").isTextual()) {
                    parts.add(first.get("degree").asText());
                }
                if (first.has("major") && first.get("major").isTextual()) {
                    parts.add(first.get("major").asText());
                }
                if (first.has("institution") && first.get("institution").isTextual()) {
                    parts.add(first.get("institution").asText());
                }
                if (!parts.isEmpty()) {
                    education = String.join(" - ", parts);
                }
            }
        }

        return ApplicationDetailResponse.builder()
                .applicationId(app.getId())
                .candidateName(app.getName())
                .phone(app.getPhone())
                .email(app.getEmail())
                .coverLetter(app.getCoverLetter())
                .status(app.getStatus())
                .fileUrl(resume != null ? resume.getFileUrl() : null)
                .candidateLocation(location)
                .candidateEducation(education)
                .score(buildScoreNode(app.getScoreDetails()))
                .build();
    }

    @Override
    @Transactional
    public NarrativeResultResponse generateNarrative(UUID userId, UUID applicationId) {
        User user = requireHrWithCompany(userId);
        Application app = findOwnedApplication(user.getCompany().getId(), applicationId);

        Resume resume = app.getResume();
        Job job = app.getJob();
        JsonNode parsedCv = resume != null ? parseJson(resume.getParsedCv()) : null;
        JsonNode parsedJd = job != null ? parseJson(job.getParsedJd()) : null;
        if (parsedCv == null || parsedJd == null) {
            throw new IllegalStateException("CV hoặc JD chưa được phân tích, không thể tạo gợi ý AI");
        }

        AiServiceClient.EvaluateResult evaluation = aiServiceClient.evaluate(parsedCv, parsedJd);
        if (evaluation == null) {
            throw new IllegalStateException("Không thể tạo gợi ý từ AI, vui lòng thử lại sau");
        }

        // Keep cached score_details in sync so getApplicationDetail reflects the newly generated narrative.
        if (app.getScoreDetails() != null) {
            String merged = mergeNarrativeIntoScoreDetails(
                    app.getScoreDetails(), evaluation.narrative() != null ? evaluation.narrative() : "");
            app.setScoreDetails(merged);
            app.setScoredAt(Instant.now());
            applicationRepository.save(app);
        }

        return NarrativeResultResponse.builder()
                .narrative(evaluation.narrative())
                .isValidCv(evaluation.isValidCv())
                .build();
    }

    private Application findOwnedApplication(UUID companyId, UUID applicationId) {
        List<Application> list = entityManager.createQuery(
                        """
                        SELECT a FROM Application a
                        JOIN FETCH a.job j
                        LEFT JOIN FETCH a.resume r
                        WHERE a.id = :id
                        """,
                        Application.class)
                .setParameter("id", applicationId)
                .setMaxResults(1)
                .getResultList();

        if (list.isEmpty()) {
            throw new NoSuchElementException("Không tìm thấy đơn ứng tuyển");
        }
        Application app = list.get(0);
        if (!app.getJob().getCompany().getId().equals(companyId)) {
            throw new NoSuchElementException("Không tìm thấy đơn ứng tuyển");
        }
        return app;
    }

    private String mergeNarrativeIntoScoreDetails(String rawScoreDetails, String narrative) {
        JsonNode root = parseJson(rawScoreDetails);
        if (root instanceof ObjectNode rootObject) {
            JsonNode evaluationNode = rootObject.get("evaluation");
            if (evaluationNode instanceof ObjectNode evalObject) {
                evalObject.put("narrative", narrative);
            }
            try {
                return objectMapper.writeValueAsString(rootObject);
            } catch (Exception ex) {
                log.warn("Could not serialize merged score_details", ex);
            }
        }
        return rawScoreDetails;
    }

    @Override
    @Transactional
    public void updateApplicationStatus(UUID userId, UUID applicationId, String status) {
        String canonicalStatus = parseApplicationStatus(status);
        User user = requireHrWithCompany(userId);

        List<Application> list = entityManager.createQuery(
                        """
                        SELECT a FROM Application a
                        JOIN FETCH a.job j
                        LEFT JOIN FETCH a.resume r
                        LEFT JOIN FETCH r.user u
                        WHERE a.id = :id
                        """,
                        Application.class)
                .setParameter("id", applicationId)
                .setMaxResults(1)
                .getResultList();

        if (list.isEmpty()) {
            throw new NoSuchElementException("Không tìm thấy đơn ứng tuyển");
        }
        Application app = list.get(0);
        if (!app.getJob().getCompany().getId().equals(user.getCompany().getId())) {
            throw new NoSuchElementException("Không tìm thấy đơn ứng tuyển");
        }

        app.setStatus(canonicalStatus);
        applicationRepository.save(app);
        notifyStatusChanged(app, canonicalStatus);
    }

    private String parseApplicationStatus(String status) {
        if (status == null || status.isBlank()) {
            throw new IllegalArgumentException("Trạng thái không hợp lệ");
        }
        String trimmed = status.trim();
        return VALID_APPLICATION_STATUSES.stream()
                .filter(s -> s.equalsIgnoreCase(trimmed))
                .findFirst()
                .orElseThrow(() -> new IllegalArgumentException("Trạng thái không hợp lệ"));
    }

    private void notifyStatusChanged(Application app, String status) {
        try {
            User candidateUser = app.getResume() != null ? app.getResume().getUser() : null;
            if (candidateUser == null) {
                return;
            }
            String displayStatus = ApplicationStatusDisplay.forCandidate(status);
            String statusLabel = switch (displayStatus != null ? displayStatus : "") {
                case "ReceivedCV" -> "Đã nhận CV";
                case "Interview" -> "Mời phỏng vấn";
                case "Offer" -> "Nhận offer";
                case "Hired" -> "Đã tuyển";
                case "Failed" -> "Từ chối";
                default -> "Đang chờ xử lý";
            };
            notificationService.createNotification(
                    candidateUser,
                    "ApplicationStatusChanged",
                    "Cập nhật trạng thái đơn ứng tuyển",
                    String.format(
                            "Đơn ứng tuyển vào vị trí \"%s\" của bạn đã chuyển sang trạng thái \"%s\"",
                            app.getJob().getTitle(), statusLabel),
                    "/tai-khoan-cua-toi/quan-ly-cong-viec/cong-viec-da-ung-tuyen");
        } catch (Exception ex) {
            log.error("Failed to create status-change notification for application {}", app.getId(), ex);
        }
    }

    private User requireHrWithCompany(UUID userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new NoSuchElementException("Không tìm thấy người dùng"));
        if (user.getCompany() == null) {
            throw new UnauthorizedAccessException("Tài khoản HR chưa được liên kết với công ty");
        }
        return user;
    }

    private Map<UUID, Integer> countApplications(List<Job> jobs) {
        if (jobs.isEmpty()) {
            return Collections.emptyMap();
        }
        List<UUID> ids = jobs.stream().map(Job::getId).toList();
        List<Object[]> rows = entityManager.createQuery(
                        "SELECT a.job.id, COUNT(a.id) FROM Application a WHERE a.job.id IN :ids GROUP BY a.job.id",
                        Object[].class)
                .setParameter("ids", ids)
                .getResultList();
        Map<UUID, Integer> counts = new HashMap<>();
        for (Object[] row : rows) {
            counts.put((UUID) row[0], ((Long) row[1]).intValue());
        }
        return counts;
    }

    private CandidateResponse toCandidateResponse(Application app) {
        Resume resume = app.getResume();
        JsonNode parsedCv = resume != null ? parseJson(resume.getParsedCv()) : null;
        Boolean isResume = null;
        List<String> skills = null;
        List<CandidateResponse.CandidateWorkExperienceDto> workExp = null;
        List<CandidateResponse.CandidateEducationDto> eduList = null;

        if (parsedCv != null) {
            JsonNode isResNode = parsedCv.has("is_resume") ? parsedCv.get("is_resume") : parsedCv.get("isResume");
            if (isResNode != null && isResNode.isBoolean()) {
                isResume = isResNode.asBoolean();
            }
            if (parsedCv.has("skills") && parsedCv.get("skills").isArray()) {
                skills = new ArrayList<>();
                for (JsonNode s : parsedCv.get("skills")) {
                    if (s.isTextual()) {
                        skills.add(s.asText());
                    }
                }
            }
            if (parsedCv.has("work_experience") && parsedCv.get("work_experience").isArray()) {
                workExp = new ArrayList<>();
                for (JsonNode w : parsedCv.get("work_experience")) {
                    workExp.add(CandidateResponse.CandidateWorkExperienceDto.builder()
                            .company(textOrNull(w, "company"))
                            .role(textOrNull(w, "role"))
                            .start(textOrNull(w, "start"))
                            .end(textOrNull(w, "end"))
                            .isCurrent(w.path("is_current").asBoolean(false))
                            .build());
                }
            }
            if (parsedCv.has("education") && parsedCv.get("education").isArray()) {
                eduList = new ArrayList<>();
                for (JsonNode e : parsedCv.get("education")) {
                    eduList.add(CandidateResponse.CandidateEducationDto.builder()
                            .institution(textOrNull(e, "institution"))
                            .degree(textOrNull(e, "degree"))
                            .major(textOrNull(e, "major"))
                            .build());
                }
            }
        }

        return CandidateResponse.builder()
                .applicationId(app.getId())
                .candidateId(resume != null && resume.getUser() != null ? resume.getUser().getId() : null)
                .candidateName(app.getName())
                .email(app.getEmail())
                .phone(app.getPhone())
                .resumeUrl(resume != null ? resume.getFileUrl() : null)
                .appliedAt(app.getAppliedAt())
                .status(app.getStatus())
                .matchScore(app.getMatchScore())
                .hasCoverLetter(app.getCoverLetter() != null && !app.getCoverLetter().isBlank())
                .isResume(isResume)
                .skills(skills)
                .workExperience(workExp)
                .education(eduList)
                .build();
    }

    private ScoreWeightsDto parseScoreWeights(String raw) {
        if (raw == null || raw.isBlank()) {
            return null;
        }
        try {
            return objectMapper.readValue(raw, ScoreWeightsDto.class);
        } catch (Exception e) {
            return null;
        }
    }

    private Object buildScoreNode(String rawScoreDetails) {
        JsonNode root = parseJson(rawScoreDetails);
        if (root == null || !root.isObject()) {
            return null;
        }
        JsonNode scores = root.get("scores");
        JsonNode eval = root.get("evaluation");
        if (scores == null && eval == null) {
            return objectMapper.convertValue(root, Object.class);
        }
        ObjectNode out = objectMapper.createObjectNode();
        out.set("totalScore", root.path("final_score"));
        if (scores != null) {
            out.set("skillsScore", scores.path("skills"));
            out.set("experienceScore", scores.path("experience"));
            out.set("educationScore", scores.path("education"));
            out.set("semanticScore", scores.path("semantic"));
            out.set("locationScore", scores.path("location"));
        }
        if (eval != null) {
            out.set("skillDetails", eval.path("skill_details"));
            out.set("missingMustHaveSkills", eval.path("missing_must_have"));
            out.set("missingPreferredSkills", eval.path("missing_preferred"));
            out.set("bonusSkills", eval.path("bonus_skills"));
            out.set("skillMatchRate", eval.path("skill_match_rate"));
            out.set("experienceDetail", eval.path("experience_detail"));
            out.set("educationVerdict", eval.path("education_verdict"));
            out.set("isValidCv", eval.path("is_valid_cv"));
            out.set("narrative", eval.path("narrative"));
        }
        return objectMapper.convertValue(out, Object.class);
    }

    private JsonNode parseJson(String raw) {
        if (raw == null || raw.isBlank()) {
            return null;
        }
        try {
            return objectMapper.readTree(raw);
        } catch (Exception e) {
            return null;
        }
    }

    private String textOrNull(JsonNode node, String field) {
        JsonNode child = node.get(field);
        return (child != null && !child.isNull() && child.isTextual()) ? child.asText() : null;
    }
}
