package id.vn.quocdk.careerhub.service;

import id.vn.quocdk.careerhub.dto.request.ApplyJobRequest;
import id.vn.quocdk.careerhub.dto.response.ApplicationResultResponse;
import id.vn.quocdk.careerhub.dto.response.JobApplicationStatusResponse;
import id.vn.quocdk.careerhub.dto.response.ResumeResponse;
import java.util.List;
import java.util.UUID;
import org.springframework.web.multipart.MultipartFile;

public interface CandidateService {
    List<ResumeResponse> getResumes(UUID userId);

    ResumeResponse uploadResume(UUID userId, MultipartFile file);

    ResumeResponse toggleLookingForJobStatus(UUID userId, UUID resumeId, boolean isLookingForJob);

    ResumeResponse updateResumePublicStatus(UUID userId, UUID resumeId);

    void deleteResume(UUID userId, UUID resumeId);

    ApplicationResultResponse applyJob(UUID userId, ApplyJobRequest request);

    JobApplicationStatusResponse getApplicationStatus(UUID userId, UUID jobId);

    void withdrawApplication(UUID userId, UUID applicationId);
}
