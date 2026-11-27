package id.vn.quocdk.careerhub.service.impl;

import com.fasterxml.jackson.databind.ObjectMapper;
import id.vn.quocdk.careerhub.dto.request.SaveCvRequest;
import id.vn.quocdk.careerhub.dto.response.CvResponse;
import id.vn.quocdk.careerhub.entity.Cv;
import id.vn.quocdk.careerhub.entity.User;
import id.vn.quocdk.careerhub.exception.UnauthorizedAccessException;
import id.vn.quocdk.careerhub.repository.CvRepository;
import id.vn.quocdk.careerhub.repository.UserRepository;
import id.vn.quocdk.careerhub.service.CvService;
import java.util.Collections;
import java.util.List;
import java.util.NoSuchElementException;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class CvServiceImpl implements CvService {

    private final CvRepository cvRepository;
    private final UserRepository userRepository;
    private final ObjectMapper objectMapper;

    public CvServiceImpl(CvRepository cvRepository, UserRepository userRepository, ObjectMapper objectMapper) {
        this.cvRepository = cvRepository;
        this.userRepository = userRepository;
        this.objectMapper = objectMapper;
    }

    @Override
    @Transactional(readOnly = true)
    public List<CvResponse> getCvs(UUID userId) {
        return cvRepository.findByUserIdOrderByUpdatedAtDesc(userId).stream()
                .map(this::toResponse)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public CvResponse getCvById(UUID userId, UUID cvId) {
        return toResponse(getOwnedCv(userId, cvId));
    }

    @Override
    @Transactional
    public CvResponse createCv(UUID userId, SaveCvRequest request) {
        validateRequest(request);
        User user = userRepository.getReferenceById(userId);
        Cv cv = Cv.builder()
                .user(user)
                .name(request.getName().trim())
                .templateId(request.getTemplateId())
                .sections(writeJson(request.getSections(), "[]"))
                .style(writeJson(request.getStyle(), "{}"))
                .schemaVersion((short) 1)
                .build();
        Cv saved = cvRepository.save(cv);
        return toResponse(saved);
    }

    @Override
    @Transactional
    public CvResponse updateCv(UUID userId, UUID cvId, SaveCvRequest request) {
        validateRequest(request);
        Cv cv = getOwnedCv(userId, cvId);
        cv.setName(request.getName().trim());
        cv.setTemplateId(request.getTemplateId());
        cv.setSections(writeJson(request.getSections(), "[]"));
        cv.setStyle(writeJson(request.getStyle(), "{}"));
        Cv saved = cvRepository.save(cv);
        return toResponse(saved);
    }

    @Override
    @Transactional
    public void deleteCv(UUID userId, UUID cvId) {
        Cv cv = getOwnedCv(userId, cvId);
        cvRepository.delete(cv);
    }

    private Cv getOwnedCv(UUID userId, UUID cvId) {
        Cv cv = cvRepository.findById(cvId)
                .orElseThrow(() -> new NoSuchElementException("Không tìm thấy CV"));
        if (!cv.getUser().getId().equals(userId)) {
            throw new UnauthorizedAccessException("Bạn không có quyền truy cập CV này");
        }
        return cv;
    }

    private void validateRequest(SaveCvRequest request) {
        if (request.getName() == null || request.getName().isBlank()) {
            throw new IllegalArgumentException("Tên CV không được để trống");
        }
        if (request.getTemplateId() == null || request.getTemplateId().isBlank()) {
            throw new IllegalArgumentException("Mẫu CV không được để trống");
        }
    }

    private String writeJson(Object node, String fallback) {
        if (node == null) {
            return fallback;
        }
        try {
            return objectMapper.writeValueAsString(node);
        } catch (Exception e) {
            throw new IllegalArgumentException("Invalid JSON payload");
        }
    }

    private Object readJson(String raw, String fallback) {
        try {
            return objectMapper.readValue(raw != null ? raw : fallback, Object.class);
        } catch (Exception e) {
            return Collections.emptyMap();
        }
    }

    private CvResponse toResponse(Cv cv) {
        return CvResponse.builder()
                .id(cv.getId())
                .name(cv.getName())
                .templateId(cv.getTemplateId())
                .sections(readJson(cv.getSections(), "[]"))
                .style(readJson(cv.getStyle(), "{}"))
                .schemaVersion(cv.getSchemaVersion())
                .createdAt(cv.getCreatedAt())
                .updatedAt(cv.getUpdatedAt())
                .build();
    }
}
