package id.vn.quocdk.careerhub.service;

import id.vn.quocdk.careerhub.dto.response.FollowingCompaniesLikedStatusResponse;
import id.vn.quocdk.careerhub.dto.response.FollowingJobsLikedStatusResponse;
import id.vn.quocdk.careerhub.dto.response.FollowingToggleResultResponse;
import id.vn.quocdk.careerhub.dto.response.LikedJobResponse;
import java.util.List;
import java.util.UUID;

public interface FollowingService {
    FollowingToggleResultResponse toggleJobLike(UUID userId, UUID jobId);

    FollowingToggleResultResponse toggleCompanyLike(UUID userId, UUID companyId);

    FollowingJobsLikedStatusResponse getLikedJobStatus(UUID userId, List<UUID> jobIds);

    FollowingCompaniesLikedStatusResponse getLikedCompanyStatus(UUID userId, List<UUID> companyIds);

    List<LikedJobResponse> getLikedJobs(UUID userId);
}
