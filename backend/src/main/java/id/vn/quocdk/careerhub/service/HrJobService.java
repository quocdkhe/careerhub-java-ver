package id.vn.quocdk.careerhub.service;

import id.vn.quocdk.careerhub.constant.JobStatus;
import id.vn.quocdk.careerhub.dto.request.CreateJobRequest;
import id.vn.quocdk.careerhub.dto.request.ScoreWeightsDto;
import id.vn.quocdk.careerhub.dto.response.CategoryResponse;
import id.vn.quocdk.careerhub.dto.response.ExperienceLevelResponse;
import id.vn.quocdk.careerhub.dto.response.HrJobOptionResponse;
import id.vn.quocdk.careerhub.dto.response.JobDetailResponse;
import id.vn.quocdk.careerhub.dto.response.JobPostingResponse;
import id.vn.quocdk.careerhub.dto.response.PageResponse;
import id.vn.quocdk.careerhub.dto.response.ScoreWeightsUpdateResultResponse;
import java.util.List;
import java.util.UUID;

public interface HrJobService {
    List<HrJobOptionResponse> getJobOptions(UUID userId);

    PageResponse<JobPostingResponse> getJobs(UUID userId, String search, JobStatus status, int page, int pageSize);

    JobDetailResponse getJobDetailsById(UUID uid);

    List<CategoryResponse> getCategories();

    List<ExperienceLevelResponse> getExperienceLevels();

    UUID createJob(UUID userId, CreateJobRequest request);

    void updateJob(UUID userId, UUID uid, CreateJobRequest request);

    void closeJob(UUID userId, UUID uid);

    ScoreWeightsUpdateResultResponse updateScoreWeights(UUID userId, UUID uid, ScoreWeightsDto weights);
}
