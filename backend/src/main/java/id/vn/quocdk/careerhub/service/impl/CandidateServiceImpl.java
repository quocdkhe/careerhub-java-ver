package id.vn.quocdk.careerhub.service.impl;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import id.vn.quocdk.careerhub.dto.response.JobApplicationStatusResponse;
import id.vn.quocdk.careerhub.dto.response.ResumeResponse;
import id.vn.quocdk.careerhub.entity.Application;
import id.vn.quocdk.careerhub.entity.Resume;
import id.vn.quocdk.careerhub.exception.UnauthorizedAccessException;
import id.vn.quocdk.careerhub.repository.ApplicationRepository;
import id.vn.quocdk.careerhub.repository.JobRepository;
import id.vn.quocdk.careerhub.repository.ResumeRepository;
import id.vn.quocdk.careerhub.service.CandidateService;
import id.vn.quocdk.careerhub.service.FileService;
import id.vn.quocdk.careerhub.util.ApplicationStatusDisplay;
import java.util.List;
import java.util.NoSuchElementException;
import java.util.Optional;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class CandidateServiceImpl implements CandidateService {

    private final ResumeRepository resumeRepository;
    private final ApplicationRepository applicationRepository;
    private final JobRepository jobRepository;
    private final FileService fileService;
    private final ObjectMapper objectMapper;

    public CandidateServiceImpl(
            ResumeRepository resumeRepository,
            ApplicationRepository applicationRepository,
            JobRepository jobRepository,
            FileService fileService,
            ObjectMapper objectMapper) {
        this.resumeRepository = resumeRepository;
        this.applicationRepository = applicationRepository;
        this.jobRepository = jobRepository;
        this.fileService = fileService;
        this.objectMapper = objectMapper;
    }

    @Override
    @Transactional(readOnly = true)
    public List<ResumeResponse> getResumes(UUID userId) {
        return resumeRepository.findByUserIdOrderByCreatedAtDesc(userId).stream()
                .map(this::toResumeResponse)
                .toList();
    }

    @Override
    @Transactional
    public ResumeResponse toggleLookingForJobStatus(UUID userId, UUID resumeId, boolean isLookingForJob) {
        Resume resume = resumeRepository.findById(resumeId)
                .orElseThrow(() -> new NoSuchElementException("Không tìm thấy CV"));
        if (!resume.getUser().getId().equals(userId)) {
            throw new UnauthorizedAccessException("Bạn không có quyền chỉnh sửa CV này");
        }
        resume.setPublic(isLookingForJob);
        Resume saved = resumeRepository.save(resume);
        return toResumeResponse(saved);
    }

    @Override
    @Transactional
    public ResumeResponse updateResumePublicStatus(UUID userId, UUID resumeId) {
        Resume resume = resumeRepository.findById(resumeId)
                .orElseThrow(() -> new NoSuchElementException("Không tìm thấy CV"));
        if (!resume.getUser().getId().equals(userId)) {
            throw new UnauthorizedAccessException("Bạn không có quyền thay đổi trạng thái CV này");
        }
        resume.setPublic(!resume.isPublic());
        Resume saved = resumeRepository.save(resume);
        return toResumeResponse(saved);
    }

    @Override
    @Transactional
    public void deleteResume(UUID userId, UUID resumeId) {
        Resume resume = resumeRepository.findById(resumeId)
                .orElseThrow(() -> new NoSuchElementException("Không tìm thấy CV"));
        if (!resume.getUser().getId().equals(userId)) {
            throw new UnauthorizedAccessException("Bạn không có quyền xóa CV này");
        }
        if (applicationRepository.existsByResumeId(resumeId)) {
            throw new IllegalArgumentException("Bạn không thể xóa CV đang trong quá trình ứng tuyển");
        }
        if (resume.getFileUrl() != null) {
            fileService.deleteFile(resume.getFileUrl());
        }
        resumeRepository.delete(resume);
    }

    @Override
    @Transactional(readOnly = true)
    public JobApplicationStatusResponse getApplicationStatus(UUID userId, UUID jobId) {
        if (!jobRepository.existsById(jobId)) {
            throw new NoSuchElementException("Không tìm thấy công việc");
        }
        Optional<Application> appOpt = applicationRepository.findByCandidateAndJob(userId, jobId);
        if (appOpt.isEmpty()) {
            return JobApplicationStatusResponse.builder()
                    .status("NotApplied")
                    .cvAppliedUrl("")
                    .fileName(null)
                    .appliedAt(null)
                    .build();
        }
        Application app = appOpt.get();
        String statusDisplay = ApplicationStatusDisplay.forCandidate(app.getStatus());
        return JobApplicationStatusResponse.builder()
                .status(statusDisplay != null ? statusDisplay : "")
                .cvAppliedUrl(app.getResume() != null && app.getResume().getFileUrl() != null
                        ? app.getResume().getFileUrl()
                        : "")
                .fileName(app.getResume() != null ? app.getResume().getFileName() : null)
                .appliedAt(app.getAppliedAt())
                .build();
    }

    @Override
    @Transactional
    public void withdrawApplication(UUID userId, UUID applicationId) {
        Application app = applicationRepository.findById(applicationId)
                .orElseThrow(() -> new NoSuchElementException("Không tìm thấy đơn ứng tuyển"));
        if (app.getResume() == null || !app.getResume().getUser().getId().equals(userId)) {
            throw new UnauthorizedAccessException("Bạn không có quyền rút đơn ứng tuyển này");
        }
        if (app.getStatus() != null) {
            throw new IllegalStateException("Chỉ có thể rút đơn ứng tuyển đang chờ xử lý");
        }
        applicationRepository.delete(app);
    }

    private ResumeResponse toResumeResponse(Resume resume) {
        return ResumeResponse.builder()
                .id(resume.getId())
                .fileName(resume.getFileName())
                .fileUrl(resume.getFileUrl())
                .createdDate(resume.getCreatedAt())
                .isLookingForJob(resume.isPublic())
                .isResume(extractIsResume(resume.getParsedCv()))
                .build();
    }

    private Boolean extractIsResume(String parsedCv) {
        if (parsedCv == null || parsedCv.isBlank()) {
            return null;
        }
        try {
            JsonNode root = objectMapper.readTree(parsedCv);
            JsonNode node = root.get("is_resume");
            if (node == null || node.isNull()) {
                node = root.get("isResume");
            }
            return (node != null && node.isBoolean()) ? node.asBoolean() : null;
        } catch (Exception e) {
            return null;
        }
    }
}
