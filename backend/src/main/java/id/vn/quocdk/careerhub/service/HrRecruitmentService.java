package id.vn.quocdk.careerhub.service;

import id.vn.quocdk.careerhub.dto.response.ApplicationDetailResponse;
import id.vn.quocdk.careerhub.dto.response.CandidateResponse;
import id.vn.quocdk.careerhub.dto.response.JobItemResponse;
import id.vn.quocdk.careerhub.dto.response.NarrativeResultResponse;
import id.vn.quocdk.careerhub.dto.response.PageResponse;
import java.util.UUID;

public interface HrRecruitmentService {
    PageResponse<JobItemResponse> getJobs(UUID userId, String search, String status, int page, int pageSize);

    PageResponse<CandidateResponse> getCandidates(
            UUID userId, UUID jobId, String status, int page, int pageSize, String sortByScore);

    ApplicationDetailResponse getApplicationDetail(UUID userId, UUID applicationId);

    NarrativeResultResponse generateNarrative(UUID userId, UUID applicationId);

    void updateApplicationStatus(UUID userId, UUID applicationId, String status);
}
