package id.vn.quocdk.careerhub.service;

import id.vn.quocdk.careerhub.dto.response.JobApplicationStatusResponse;
import id.vn.quocdk.careerhub.dto.response.ResumeResponse;
import java.util.List;
import java.util.UUID;

public interface CandidateService {
    List<ResumeResponse> getResumes(UUID userId);

    ResumeResponse toggleLookingForJobStatus(UUID userId, UUID resumeId, boolean isLookingForJob);

    ResumeResponse updateResumePublicStatus(UUID userId, UUID resumeId);

    void deleteResume(UUID userId, UUID resumeId);

    JobApplicationStatusResponse getApplicationStatus(UUID userId, UUID jobId);

    void withdrawApplication(UUID userId, UUID applicationId);
}
