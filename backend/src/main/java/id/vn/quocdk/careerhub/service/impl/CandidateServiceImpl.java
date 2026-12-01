package id.vn.quocdk.careerhub.service.impl;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import id.vn.quocdk.careerhub.dto.request.ApplyJobRequest;
import id.vn.quocdk.careerhub.dto.response.ApplicationResultResponse;
import id.vn.quocdk.careerhub.dto.response.JobApplicationStatusResponse;
import id.vn.quocdk.careerhub.dto.response.ResumeResponse;
import id.vn.quocdk.careerhub.entity.Application;
import id.vn.quocdk.careerhub.entity.Job;
import id.vn.quocdk.careerhub.entity.Resume;
import id.vn.quocdk.careerhub.entity.User;
import id.vn.quocdk.careerhub.entity.UserRole;
import id.vn.quocdk.careerhub.exception.UnauthorizedAccessException;
import id.vn.quocdk.careerhub.messaging.AiCommandOutboxService;
import id.vn.quocdk.careerhub.repository.ApplicationRepository;
import id.vn.quocdk.careerhub.repository.JobRepository;
import id.vn.quocdk.careerhub.repository.ResumeRepository;
import id.vn.quocdk.careerhub.repository.UserRepository;
import id.vn.quocdk.careerhub.service.CandidateService;
import id.vn.quocdk.careerhub.service.FileService;
import id.vn.quocdk.careerhub.service.NotificationService;
import id.vn.quocdk.careerhub.util.ApplicationStatusDisplay;
import jakarta.persistence.EntityManager;
import java.time.Instant;
import java.util.List;
import java.util.NoSuchElementException;
import java.util.Optional;
import java.util.UUID;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

@Service
public class CandidateServiceImpl implements CandidateService {

    private static final Logger log = LoggerFactory.getLogger(CandidateServiceImpl.class);
    private static final long MAX_RESUME_FILE_SIZE_BYTES = 5L * 1024 * 1024;

    private final ResumeRepository resumeRepository;
    private final ApplicationRepository applicationRepository;
    private final JobRepository jobRepository;
    private final UserRepository userRepository;
    private final NotificationService notificationService;
    private final EntityManager entityManager;
    private final FileService fileService;
    private final ObjectMapper objectMapper;
    private final AiCommandOutboxService aiCommandOutboxService;

    public CandidateServiceImpl(
            ResumeRepository resumeRepository,
            ApplicationRepository applicationRepository,
            JobRepository jobRepository,
            UserRepository userRepository,
            NotificationService notificationService,
            EntityManager entityManager,
            FileService fileService,
            ObjectMapper objectMapper,
            AiCommandOutboxService aiCommandOutboxService) {
        this.resumeRepository = resumeRepository;
        this.applicationRepository = applicationRepository;
        this.jobRepository = jobRepository;
        this.userRepository = userRepository;
        this.notificationService = notificationService;
        this.entityManager = entityManager;
        this.fileService = fileService;
        this.objectMapper = objectMapper;
        this.aiCommandOutboxService = aiCommandOutboxService;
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
    public ResumeResponse uploadResume(UUID userId, MultipartFile file) {
        if (file != null && file.getSize() > MAX_RESUME_FILE_SIZE_BYTES) {
            throw new IllegalArgumentException("Kích thước file CV không được vượt quá 5MB");
        }
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new NoSuchElementException("Không tìm thấy người dùng"));

        String fileUrl = fileService.uploadFile(file);
        Resume resume = Resume.builder()
                .user(user)
                .fileName(file.getOriginalFilename() != null ? file.getOriginalFilename() : "resume.pdf")
                .fileUrl(fileUrl)
                .isPublic(false)
                .build();
        Resume saved = resumeRepository.save(resume);
        aiCommandOutboxService.enqueueCv(saved.getId(), saved.getFileUrl());
        return toResumeResponse(saved);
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
    @Transactional
    public ApplicationResultResponse applyJob(UUID userId, ApplyJobRequest request) {
        Resume resume = resumeRepository.findById(request.getResumeId())
                .orElseThrow(() -> new NoSuchElementException("Không tìm thấy CV"));
        if (!resume.getUser().getId().equals(userId)) {
            throw new UnauthorizedAccessException("CV này không thuộc về bạn");
        }

        Job job = jobRepository.findById(request.getJobId())
                .orElseThrow(() -> new NoSuchElementException("Không tìm thấy công việc"));

        if (applicationRepository.findByCandidateAndJob(userId, request.getJobId()).isPresent()) {
            throw new IllegalArgumentException("Bạn đã ứng tuyển công việc này rồi");
        }

        Application application = Application.builder()
                .resume(resume)
                .job(job)
                .email(request.getEmail().trim())
                .name(request.getName().trim())
                .phone(request.getPhone().trim())
                .coverLetter(request.getCoverLetter())
                .appliedAt(Instant.now())
                .build();
        Application saved = applicationRepository.save(application);
        notifyNewApplication(saved, job);

        return ApplicationResultResponse.builder()
                .id(saved.getId())
                .jobId(job.getId())
                .resumeId(resume.getId())
                .email(saved.getEmail())
                .name(saved.getName())
                .phone(saved.getPhone())
                .coverLetter(saved.getCoverLetter())
                .status(saved.getStatus())
                .appliedAt(saved.getAppliedAt())
                .build();
    }

    private void notifyNewApplication(Application app, Job job) {
        try {
            List<User> hrs = entityManager.createQuery(
                            "SELECT u FROM User u WHERE u.role = :role AND u.company.id = :companyId ORDER BY u.createdAt ASC",
                            User.class)
                    .setParameter("role", UserRole.HR)
                    .setParameter("companyId", job.getCompany().getId())
                    .getResultList();
            if (hrs.isEmpty()) {
                return;
            }
            String subtitle = String.format("%s vừa ứng tuyển vào vị trí \"%s\"", app.getName(), job.getTitle());
            String link = "/hr/quan-li-ung-vien?jobId=" + job.getId();
            for (User hr : hrs) {
                notificationService.createNotification(
                        hr,
                        "NewApplication",
                        "Có đơn ứng tuyển mới",
                        subtitle,
                        link);
            }
        } catch (Exception ex) {
            log.error("Failed to send new-application notification for application {}", app.getId(), ex);
        }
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
