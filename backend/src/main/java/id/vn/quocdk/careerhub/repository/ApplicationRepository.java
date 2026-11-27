package id.vn.quocdk.careerhub.repository;

import id.vn.quocdk.careerhub.entity.Application;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface ApplicationRepository extends JpaRepository<Application, UUID> {

    boolean existsByResumeId(UUID resumeId);

    @Query("""
            SELECT a FROM Application a
            LEFT JOIN FETCH a.resume r
            WHERE r.user.id = :userId AND a.job.id = :jobId
            """)
    Optional<Application> findByCandidateAndJob(@Param("userId") UUID userId, @Param("jobId") UUID jobId);

    @Query("""
            SELECT a FROM Application a
            JOIN FETCH a.job j
            JOIN FETCH j.company c
            LEFT JOIN FETCH j.branch b
            JOIN a.resume r
            WHERE r.user.id = :userId
              AND (:status IS NULL OR a.status = :status)
            ORDER BY a.appliedAt DESC
            """)
    List<Application> findByCandidateUserIdAndStatus(
            @Param("userId") UUID userId,
            @Param("status") String status);

    @Query("""
            SELECT a FROM Application a
            JOIN FETCH a.job j
            JOIN FETCH j.company c
            LEFT JOIN FETCH j.branch b
            JOIN a.resume r
            WHERE r.user.id = :userId
              AND a.status IN ('Matched', 'NotMatched')
            ORDER BY a.appliedAt DESC
            """)
    List<Application> findReceivedCvByCandidateUserId(@Param("userId") UUID userId);
}
