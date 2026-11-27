package id.vn.quocdk.careerhub.repository;

import id.vn.quocdk.careerhub.entity.FollowingJob;
import id.vn.quocdk.careerhub.entity.Job;
import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface FollowingJobRepository extends JpaRepository<FollowingJob, FollowingJob.FollowingJobId> {

    @Query("SELECT fj.id.jobId FROM FollowingJob fj WHERE fj.id.userId = :userId AND fj.id.jobId IN :jobIds")
    List<UUID> findLikedJobIds(@Param("userId") UUID userId, @Param("jobIds") List<UUID> jobIds);

    @Query("""
            SELECT j FROM FollowingJob fj
            JOIN fj.job j
            JOIN FETCH j.company c
            LEFT JOIN FETCH j.branch b
            WHERE fj.id.userId = :userId
            """)
    List<Job> findLikedJobsByUserId(@Param("userId") UUID userId);
}
