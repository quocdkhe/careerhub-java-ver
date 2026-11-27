package id.vn.quocdk.careerhub.service.impl;

import id.vn.quocdk.careerhub.dto.response.FollowingCompaniesLikedStatusResponse;
import id.vn.quocdk.careerhub.dto.response.FollowingJobsLikedStatusResponse;
import id.vn.quocdk.careerhub.dto.response.FollowingToggleResultResponse;
import id.vn.quocdk.careerhub.dto.response.LikedJobResponse;
import id.vn.quocdk.careerhub.entity.Company;
import id.vn.quocdk.careerhub.entity.FollowingCompany;
import id.vn.quocdk.careerhub.entity.FollowingJob;
import id.vn.quocdk.careerhub.entity.Job;
import id.vn.quocdk.careerhub.entity.User;
import id.vn.quocdk.careerhub.repository.CompanyRepository;
import id.vn.quocdk.careerhub.repository.FollowingCompanyRepository;
import id.vn.quocdk.careerhub.repository.FollowingJobRepository;
import id.vn.quocdk.careerhub.repository.JobRepository;
import id.vn.quocdk.careerhub.repository.UserRepository;
import id.vn.quocdk.careerhub.service.FollowingService;
import id.vn.quocdk.careerhub.util.SalaryFormatter;
import java.util.Collections;
import java.util.HashSet;
import java.util.List;
import java.util.NoSuchElementException;
import java.util.Set;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class FollowingServiceImpl implements FollowingService {

    private final FollowingJobRepository followingJobRepository;
    private final FollowingCompanyRepository followingCompanyRepository;
    private final UserRepository userRepository;
    private final JobRepository jobRepository;
    private final CompanyRepository companyRepository;

    public FollowingServiceImpl(
            FollowingJobRepository followingJobRepository,
            FollowingCompanyRepository followingCompanyRepository,
            UserRepository userRepository,
            JobRepository jobRepository,
            CompanyRepository companyRepository) {
        this.followingJobRepository = followingJobRepository;
        this.followingCompanyRepository = followingCompanyRepository;
        this.userRepository = userRepository;
        this.jobRepository = jobRepository;
        this.companyRepository = companyRepository;
    }

    @Override
    @Transactional
    public FollowingToggleResultResponse toggleJobLike(UUID userId, UUID jobId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new NoSuchElementException("User not found"));

        FollowingJob.FollowingJobId id = new FollowingJob.FollowingJobId(jobId, userId);
        if (followingJobRepository.existsById(id)) {
            followingJobRepository.deleteById(id);
            return new FollowingToggleResultResponse(false);
        }

        Job job = jobRepository.findById(jobId)
                .orElseThrow(() -> new NoSuchElementException("Job not found"));

        followingJobRepository.save(FollowingJob.builder().id(id).user(user).job(job).build());
        return new FollowingToggleResultResponse(true);
    }

    @Override
    @Transactional
    public FollowingToggleResultResponse toggleCompanyLike(UUID userId, UUID companyId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new NoSuchElementException("User not found"));

        FollowingCompany.FollowingCompanyId id = new FollowingCompany.FollowingCompanyId(userId, companyId);
        if (followingCompanyRepository.existsById(id)) {
            followingCompanyRepository.deleteById(id);
            return new FollowingToggleResultResponse(false);
        }

        Company company = companyRepository.findById(companyId)
                .orElseThrow(() -> new NoSuchElementException("Company not found"));

        followingCompanyRepository.save(FollowingCompany.builder().id(id).user(user).company(company).build());
        return new FollowingToggleResultResponse(true);
    }

    @Override
    @Transactional(readOnly = true)
    public FollowingJobsLikedStatusResponse getLikedJobStatus(UUID userId, List<UUID> jobIds) {
        if (jobIds == null || jobIds.isEmpty()) {
            return new FollowingJobsLikedStatusResponse(Collections.emptyList());
        }
        List<UUID> distinct = jobIds.stream().distinct().toList();
        Set<UUID> likedSet = new HashSet<>(followingJobRepository.findLikedJobIds(userId, distinct));
        return new FollowingJobsLikedStatusResponse(distinct.stream().filter(likedSet::contains).toList());
    }

    @Override
    @Transactional(readOnly = true)
    public FollowingCompaniesLikedStatusResponse getLikedCompanyStatus(UUID userId, List<UUID> companyIds) {
        if (companyIds == null || companyIds.isEmpty()) {
            return new FollowingCompaniesLikedStatusResponse(Collections.emptyList());
        }
        List<UUID> distinct = companyIds.stream().distinct().toList();
        Set<UUID> likedSet = new HashSet<>(followingCompanyRepository.findLikedCompanyIds(userId, distinct));
        return new FollowingCompaniesLikedStatusResponse(distinct.stream().filter(likedSet::contains).toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<LikedJobResponse> getLikedJobs(UUID userId) {
        return followingJobRepository.findLikedJobsByUserId(userId).stream()
                .map(job -> LikedJobResponse.builder()
                        .id(job.getId())
                        .title(job.getTitle())
                        .companyName(job.getCompany().getName() != null ? job.getCompany().getName() : "")
                        .logoUrl(job.getCompany().getLogoUrl())
                        .salary(SalaryFormatter.formatSalaryRange(
                                job.getSalaryMin(), job.getSalaryMax(), job.getCurrency(), job.isNegotiable()))
                        .location(job.getBranch() != null && job.getBranch().getCity() != null
                                ? job.getBranch().getCity()
                                : "")
                        .expiredAt(job.getExpiredAt())
                        .slug(job.getSlug() != null ? job.getSlug() : "")
                        .build())
                .toList();
    }
}
