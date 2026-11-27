package id.vn.quocdk.careerhub.service.impl;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import id.vn.quocdk.careerhub.dto.response.PageResponse;
import id.vn.quocdk.careerhub.dto.response.SavedTalentCardResponse;
import id.vn.quocdk.careerhub.dto.response.SavedTalentResponse;
import id.vn.quocdk.careerhub.dto.response.SavedTalentToggleResultResponse;
import id.vn.quocdk.careerhub.dto.response.TalentCardResponse;
import id.vn.quocdk.careerhub.dto.response.TalentDetailResponse;
import id.vn.quocdk.careerhub.entity.Resume;
import id.vn.quocdk.careerhub.entity.SavedTalent;
import id.vn.quocdk.careerhub.entity.User;
import id.vn.quocdk.careerhub.exception.UnauthorizedAccessException;
import id.vn.quocdk.careerhub.repository.ResumeRepository;
import id.vn.quocdk.careerhub.repository.SavedTalentRepository;
import id.vn.quocdk.careerhub.repository.UserRepository;
import id.vn.quocdk.careerhub.service.HrTalentSearchService;
import jakarta.persistence.EntityManager;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.ZoneOffset;
import java.util.ArrayList;
import java.util.Collections;
import java.util.HashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.NoSuchElementException;
import java.util.Optional;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class HrTalentSearchServiceImpl implements HrTalentSearchService {

    private static final int NOTE_MAX_LENGTH = 2000;

    private final UserRepository userRepository;
    private final ResumeRepository resumeRepository;
    private final SavedTalentRepository savedTalentRepository;
    private final EntityManager entityManager;
    private final ObjectMapper objectMapper;

    public HrTalentSearchServiceImpl(
            UserRepository userRepository,
            ResumeRepository resumeRepository,
            SavedTalentRepository savedTalentRepository,
            EntityManager entityManager,
            ObjectMapper objectMapper) {
        this.userRepository = userRepository;
        this.resumeRepository = resumeRepository;
        this.savedTalentRepository = savedTalentRepository;
        this.entityManager = entityManager;
        this.objectMapper = objectMapper;
    }

    @Override
    @Transactional(readOnly = true)
    public PageResponse<TalentCardResponse> search(
            UUID userId,
            int page,
            int pageSize,
            Double minYears,
            Double maxYears,
            List<String> skills,
            List<String> degrees,
            List<String> cities) {
        if (page < 1) {
            page = 1;
        }
        if (pageSize < 1) {
            pageSize = 20;
        }
        if ((minYears != null && minYears < 0) || (maxYears != null && maxYears < 0)) {
            throw new IllegalArgumentException("Số năm kinh nghiệm không được âm");
        }
        if (minYears != null && maxYears != null && minYears > maxYears) {
            throw new IllegalArgumentException("Số năm kinh nghiệm tối thiểu không được lớn hơn tối đa");
        }

        ensureHrUser(userId);

        List<String> normSkills = normalizeList(skills);
        List<String> normDegrees = normalizeList(degrees);
        List<String> normCities = normalizeList(cities);

        List<Resume> publicResumes = entityManager.createQuery(
                        """
                        SELECT r FROM Resume r
                        WHERE r.isPublic = true
                          AND r.parsedCv IS NOT NULL
                        ORDER BY r.createdAt DESC, r.id DESC
                        """,
                        Resume.class)
                .getResultList();

        List<TalentCardResponse> filtered = new ArrayList<>();
        for (Resume resume : publicResumes) {
            JsonNode root = parseJson(resume.getParsedCv());
            if (root == null) {
                continue;
            }
            if (!matchesFilters(root, minYears, maxYears, normSkills, normDegrees, normCities)) {
                continue;
            }
            filtered.add(toCard(resume, root));
        }

        long totalCount = filtered.size();
        int fromIndex = Math.min((page - 1) * pageSize, filtered.size());
        int toIndex = Math.min(fromIndex + pageSize, filtered.size());
        List<TalentCardResponse> pageItems = filtered.subList(fromIndex, toIndex);

        if (!pageItems.isEmpty()) {
            List<UUID> resumeIds = pageItems.stream().map(TalentCardResponse::getResumeId).toList();
            Map<UUID, String> savedNotes = new HashMap<>();
            for (SavedTalent st : savedTalentRepository.findByHrUserIdAndResumeIds(userId, resumeIds)) {
                savedNotes.put(st.getResume().getId(), st.getNote());
            }
            for (TalentCardResponse card : pageItems) {
                if (savedNotes.containsKey(card.getResumeId())) {
                    card.setSaved(true);
                    card.setNote(savedNotes.get(card.getResumeId()));
                }
            }
        }

        return new PageResponse<>(pageItems, page, pageSize, totalCount);
    }

    @Override
    @Transactional(readOnly = true)
    public PageResponse<SavedTalentCardResponse> getSaved(UUID userId, int page, int pageSize) {
        if (page < 1) {
            page = 1;
        }
        if (pageSize < 1) {
            pageSize = 20;
        }
        ensureHrUser(userId);

        Page<SavedTalent> result = savedTalentRepository.findSavedByHrUserId(userId, PageRequest.of(page - 1, pageSize));
        List<SavedTalentCardResponse> items = result.getContent().stream()
                .map(this::toSavedCard)
                .toList();

        return new PageResponse<>(items, page, pageSize, result.getTotalElements());
    }

    @Override
    @Transactional(readOnly = true)
    public TalentDetailResponse getDetail(UUID userId, UUID resumeId) {
        ensureHrUser(userId);
        Resume resume = ensurePublicResumeWithUser(resumeId);
        TalentDetailResponse detail = toDetail(resume);

        Optional<SavedTalent> saved = savedTalentRepository.findByHrUserIdAndResumeId(userId, resumeId);
        detail.setSaved(saved.isPresent());
        detail.setNote(saved.map(SavedTalent::getNote).orElse(null));
        return detail;
    }

    @Override
    @Transactional
    public SavedTalentToggleResultResponse toggleSave(UUID userId, UUID resumeId) {
        User hrUser = ensureHrUser(userId);
        Resume resume = ensurePublicResume(resumeId);

        Optional<SavedTalent> existing = savedTalentRepository.findByHrUserIdAndResumeId(userId, resumeId);
        if (existing.isPresent()) {
            savedTalentRepository.delete(existing.get());
            return new SavedTalentToggleResultResponse(false);
        }

        SavedTalent saved = SavedTalent.builder()
                .hrUser(hrUser)
                .resume(resume)
                .companyId(hrUser.getCompany().getId())
                .build();
        savedTalentRepository.save(saved);
        return new SavedTalentToggleResultResponse(true);
    }

    @Override
    @Transactional
    public SavedTalentResponse updateNote(UUID userId, UUID resumeId, String note) {
        if (note != null && note.length() > NOTE_MAX_LENGTH) {
            throw new IllegalArgumentException("Ghi chú tối đa " + NOTE_MAX_LENGTH + " ký tự");
        }
        User hrUser = ensureHrUser(userId);
        Resume resume = ensurePublicResume(resumeId);

        String normalized = (note == null || note.isBlank()) ? null : note.trim();
        SavedTalent saved = savedTalentRepository.findByHrUserIdAndResumeId(userId, resumeId).orElse(null);
        if (saved == null) {
            saved = SavedTalent.builder()
                    .hrUser(hrUser)
                    .resume(resume)
                    .companyId(hrUser.getCompany().getId())
                    .note(normalized)
                    .build();
        } else {
            saved.setNote(normalized);
        }
        SavedTalent persisted = savedTalentRepository.save(saved);

        return SavedTalentResponse.builder()
                .resumeId(resumeId)
                .isSaved(true)
                .note(persisted.getNote())
                .savedAt(persisted.getCreatedAt())
                .build();
    }

    private User ensureHrUser(UUID userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new NoSuchElementException("Không tìm thấy người dùng"));
        if (user.getCompany() == null) {
            throw new UnauthorizedAccessException("Tài khoản HR chưa được liên kết với công ty");
        }
        return user;
    }

    private Resume ensurePublicResume(UUID resumeId) {
        return resumeRepository.findById(resumeId)
                .filter(r -> r.isPublic() && r.getParsedCv() != null)
                .orElseThrow(() -> new NoSuchElementException("Không tìm thấy hồ sơ ứng viên"));
    }

    private Resume ensurePublicResumeWithUser(UUID resumeId) {
        List<Resume> list = entityManager.createQuery(
                        """
                        SELECT r FROM Resume r
                        LEFT JOIN FETCH r.user
                        WHERE r.id = :id AND r.isPublic = true AND r.parsedCv IS NOT NULL
                        """,
                        Resume.class)
                .setParameter("id", resumeId)
                .setMaxResults(1)
                .getResultList();
        if (list.isEmpty()) {
            throw new NoSuchElementException("Không tìm thấy hồ sơ ứng viên");
        }
        return list.get(0);
    }

    private boolean matchesFilters(
            JsonNode root,
            Double minYears,
            Double maxYears,
            List<String> skills,
            List<String> degrees,
            List<String> cities) {
        if (minYears != null || maxYears != null) {
            double years = computeTotalYears(root.get("work_experience"));
            if (minYears != null && years < minYears) {
                return false;
            }
            if (maxYears != null && years > maxYears) {
                return false;
            }
        }
        if (!skills.isEmpty()) {
            Set<String> candidateSkills = readStringList(root.get("skills")).stream()
                    .map(s -> s.toLowerCase(Locale.ROOT))
                    .collect(Collectors.toSet());
            for (String req : skills) {
                if (candidateSkills.stream().noneMatch(cs -> cs.contains(req.toLowerCase(Locale.ROOT)))) {
                    return false;
                }
            }
        }
        if (!degrees.isEmpty()) {
            List<String> candDegrees = new ArrayList<>();
            JsonNode eduNode = root.get("education");
            if (eduNode != null && eduNode.isArray()) {
                for (JsonNode e : eduNode) {
                    String deg = textOrNull(e, "degree");
                    if (deg != null) {
                        candDegrees.add(deg.toLowerCase(Locale.ROOT));
                    }
                }
            }
            boolean anyDegreeMatch = degrees.stream()
                    .anyMatch(d -> candDegrees.stream().anyMatch(cd -> cd.contains(d.toLowerCase(Locale.ROOT))));
            if (!anyDegreeMatch) {
                return false;
            }
        }
        if (!cities.isEmpty()) {
            JsonNode locNode = root.get("candidate_location");
            String rawAddr = locNode != null ? textOrNull(locNode, "raw_address") : null;
            if (rawAddr == null) {
                return false;
            }
            String lowerAddr = rawAddr.toLowerCase(Locale.ROOT);
            boolean anyCityMatch = cities.stream().anyMatch(c -> lowerAddr.contains(c.toLowerCase(Locale.ROOT)));
            if (!anyCityMatch) {
                return false;
            }
        }
        return true;
    }

    private SavedTalentCardResponse toSavedCard(SavedTalent saved) {
        Resume resume = saved.getResume();
        boolean isAvailable = resume != null && resume.isPublic() && resume.getParsedCv() != null;
        SavedTalentCardResponse.SavedTalentCardResponseBuilder<?, ?> builder = SavedTalentCardResponse.builder()
                .resumeId(saved.getResume().getId())
                .savedAt(saved.getCreatedAt())
                .isAvailable(isAvailable)
                .isSaved(true)
                .note(saved.getNote())
                .displayName("Ứng viên đã ẩn hồ sơ")
                .experiences(Collections.emptyList())
                .education(Collections.emptyList())
                .topSkills(Collections.emptyList())
                .languages(Collections.emptyList());

        if (isAvailable) {
            TalentCardResponse card = toCard(resume, parseJson(resume.getParsedCv()));
            builder.displayName(card.getDisplayName())
                    .location(card.getLocation())
                    .summary(card.getSummary())
                    .yearsOfExperience(card.getYearsOfExperience())
                    .experiences(card.getExperiences())
                    .education(card.getEducation())
                    .topSkills(card.getTopSkills())
                    .languages(card.getLanguages());
        }
        return builder.build();
    }

    private TalentCardResponse toCard(Resume resume, JsonNode root) {
        String displayName = "Ứng viên";
        if (root != null) {
            String name = textOrNull(root, "name");
            if (name != null && !name.isBlank()) {
                displayName = name;
            }
        }
        JsonNode locNode = root != null ? root.get("candidate_location") : null;
        JsonNode workNode = root != null ? root.get("work_experience") : null;
        JsonNode eduNode = root != null ? root.get("education") : null;

        List<TalentCardResponse.TalentExperienceDto> experiences = new ArrayList<>();
        if (workNode != null && workNode.isArray()) {
            for (JsonNode w : workNode) {
                experiences.add(TalentCardResponse.TalentExperienceDto.builder()
                        .role(textOrNull(w, "role"))
                        .company(textOrNull(w, "company"))
                        .start(textOrNull(w, "start"))
                        .end(textOrNull(w, "end"))
                        .isCurrent(w.path("is_current").asBoolean(false))
                        .build());
            }
        }

        List<TalentCardResponse.TalentEducationEntryDto> education = new ArrayList<>();
        if (eduNode != null && eduNode.isArray()) {
            for (JsonNode e : eduNode) {
                education.add(TalentCardResponse.TalentEducationEntryDto.builder()
                        .institution(textOrNull(e, "institution"))
                        .degree(textOrNull(e, "degree"))
                        .major(textOrNull(e, "major"))
                        .build());
            }
        }

        return TalentCardResponse.builder()
                .resumeId(resume.getId())
                .displayName(displayName)
                .location(locNode != null ? textOrNull(locNode, "raw_address") : null)
                .summary(root != null ? textOrNull(root, "summary") : null)
                .yearsOfExperience(computeTotalYears(workNode))
                .experiences(experiences)
                .education(education)
                .topSkills(root != null ? readStringList(root.get("skills")) : Collections.emptyList())
                .languages(root != null ? readStringList(root.get("languages")) : Collections.emptyList())
                .isSaved(false)
                .note(null)
                .build();
    }

    private TalentDetailResponse toDetail(Resume resume) {
        JsonNode root = parseJson(resume.getParsedCv());
        String displayName = "Ứng viên";
        if (root != null && textOrNull(root, "name") != null && !textOrNull(root, "name").isBlank()) {
            displayName = textOrNull(root, "name");
        } else if (resume.getUser() != null && resume.getUser().getName() != null && !resume.getUser().getName().isBlank()) {
            displayName = resume.getUser().getName();
        }

        JsonNode locNode = root != null ? root.get("candidate_location") : null;
        Boolean willing = (locNode != null && locNode.has("willing_to_relocate") && locNode.get("willing_to_relocate").isBoolean())
                ? locNode.get("willing_to_relocate").asBoolean()
                : null;

        List<TalentDetailResponse.TalentDetailExperienceDto> experiences = new ArrayList<>();
        JsonNode workNode = root != null ? root.get("work_experience") : null;
        if (workNode != null && workNode.isArray()) {
            for (JsonNode w : workNode) {
                Integer months = (w.has("months") && w.get("months").isInt()) ? w.get("months").asInt() : null;
                experiences.add(TalentDetailResponse.TalentDetailExperienceDto.builder()
                        .role(textOrNull(w, "role"))
                        .company(textOrNull(w, "company"))
                        .start(textOrNull(w, "start"))
                        .end(textOrNull(w, "end"))
                        .isCurrent(w.path("is_current").asBoolean(false))
                        .months(months)
                        .techStack(readStringList(w.get("tech_stack")))
                        .build());
            }
        }

        List<TalentDetailResponse.TalentDetailProjectDto> projects = new ArrayList<>();
        JsonNode projNode = root != null ? root.get("projects") : null;
        if (projNode != null && projNode.isArray()) {
            for (JsonNode p : projNode) {
                projects.add(TalentDetailResponse.TalentDetailProjectDto.builder()
                        .name(textOrNull(p, "name"))
                        .techStack(readStringList(p.get("tech_stack")))
                        .description(textOrNull(p, "description"))
                        .build());
            }
        }

        List<TalentDetailResponse.TalentDetailEducationEntryDto> education = new ArrayList<>();
        JsonNode eduNode = root != null ? root.get("education") : null;
        if (eduNode != null && eduNode.isArray()) {
            for (JsonNode e : eduNode) {
                education.add(TalentDetailResponse.TalentDetailEducationEntryDto.builder()
                        .institution(textOrNull(e, "institution"))
                        .degree(textOrNull(e, "degree"))
                        .degreeRaw(textOrNull(e, "degree_raw"))
                        .major(textOrNull(e, "major"))
                        .build());
            }
        }

        return TalentDetailResponse.builder()
                .resumeId(resume.getId())
                .displayName(displayName)
                .email(resume.getUser() != null ? resume.getUser().getEmail() : null)
                .phone(resume.getUser() != null ? resume.getUser().getPhone() : null)
                .fileUrl(resume.getFileUrl())
                .summary(root != null ? textOrNull(root, "summary") : null)
                .location(locNode != null ? textOrNull(locNode, "raw_address") : null)
                .willingToRelocate(willing)
                .yearsOfExperience(computeTotalYears(workNode))
                .skills(root != null ? readStringList(root.get("skills")) : Collections.emptyList())
                .languages(root != null ? readStringList(root.get("languages")) : Collections.emptyList())
                .experiences(experiences)
                .projects(projects)
                .education(education)
                .isSaved(false)
                .note(null)
                .build();
    }

    private double computeTotalYears(JsonNode workNode) {
        if (workNode == null || !workNode.isArray()) {
            return 0;
        }
        LocalDate now = LocalDate.now(ZoneOffset.UTC);
        int nowYm = now.getYear() * 12 + (now.getMonthValue() - 1);
        Integer earliest = null;
        Integer latest = null;

        for (JsonNode w : workNode) {
            Integer start = parseYearMonth(textOrNull(w, "start"));
            if (start == null) {
                continue;
            }
            boolean isCurrent = w.path("is_current").asBoolean(false);
            Integer end = isCurrent ? nowYm : parseYearMonth(textOrNull(w, "end"));
            if (end == null) {
                end = nowYm;
            }
            if (earliest == null || start < earliest) {
                earliest = start;
            }
            if (latest == null || end > latest) {
                latest = end;
            }
        }
        if (earliest == null || latest == null || latest <= earliest) {
            return 0;
        }
        return BigDecimal.valueOf((latest - earliest) / 12.0)
                .setScale(1, RoundingMode.HALF_UP)
                .doubleValue();
    }

    private Integer parseYearMonth(String value) {
        if (value == null || value.isBlank()) {
            return null;
        }
        String[] parts = value.split("-");
        if (parts.length < 2) {
            return null;
        }
        try {
            int year = Integer.parseInt(parts[0].trim());
            int month = Integer.parseInt(parts[1].trim());
            if (month < 1 || month > 12) {
                return null;
            }
            return year * 12 + (month - 1);
        } catch (NumberFormatException e) {
            return null;
        }
    }

    private List<String> normalizeList(List<String> input) {
        if (input == null || input.isEmpty()) {
            return Collections.emptyList();
        }
        return input.stream()
                .filter(s -> s != null && !s.isBlank())
                .map(String::trim)
                .distinct()
                .toList();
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

    private List<String> readStringList(JsonNode node) {
        if (node == null || !node.isArray()) {
            return Collections.emptyList();
        }
        List<String> result = new ArrayList<>();
        for (JsonNode item : node) {
            if (item.isTextual()) {
                result.add(item.asText());
            }
        }
        return result;
    }
}
