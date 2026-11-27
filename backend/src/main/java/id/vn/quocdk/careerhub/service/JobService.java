package id.vn.quocdk.careerhub.service;

import id.vn.quocdk.careerhub.dto.response.JobCardResponse;
import id.vn.quocdk.careerhub.dto.response.JobDetailsResponse;
import id.vn.quocdk.careerhub.dto.response.JobFilterOptionsResponse;
import id.vn.quocdk.careerhub.dto.response.PageResponse;
import id.vn.quocdk.careerhub.dto.response.UserApplicationResponse;
import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

public interface JobService {
    List<JobCardResponse> getTopJobs(int limit);

    PageResponse<JobDetailsResponse> getJobs(
            String search,
            String location,
            String companySlug,
            List<String> categorySlugs,
            List<String> subcategorySlugs,
            List<String> levelSlugs,
            List<String> workTypes,
            BigDecimal salaryMin,
            BigDecimal salaryMax,
            Boolean negotiable,
            int page,
            int pageSize);

    JobDetailsResponse getJobBySlug(String slug);

    List<JobCardResponse> getJobSuggestions(UUID jobId, int limit);

    JobFilterOptionsResponse getFilterOptions();

    List<UserApplicationResponse> getUserApplications(UUID userId, String status);
}
