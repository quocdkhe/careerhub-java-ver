package id.vn.quocdk.careerhub.repository;

import id.vn.quocdk.careerhub.entity.Job;
import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface JobRepository extends JpaRepository<Job, UUID> {

    @Query("""
            SELECT j FROM Job j
            LEFT JOIN FETCH j.branch
            LEFT JOIN FETCH j.subcategory s
            LEFT JOIN FETCH s.category
            WHERE j.id = :id
            """)
    Optional<Job> findDetailById(@Param("id") UUID id);

    @Query("""
            SELECT j FROM Job j
            WHERE j.company.id = :companyId
            ORDER BY j.createdAt DESC
            """)
    List<Job> findOptionsByCompanyId(@Param("companyId") UUID companyId, Pageable pageable);

    @Query("""
            SELECT j FROM Job j
            LEFT JOIN FETCH j.branch
            WHERE j.company.id = :companyId
              AND (:search IS NULL OR LOWER(j.title) LIKE LOWER(CONCAT('%', CAST(:search AS string), '%')))
              AND (:status IS NULL
                   OR (:status = 'Open' AND (j.expiredAt IS NULL OR j.expiredAt > :now))
                   OR (:status = 'Closed' AND j.expiredAt IS NOT NULL AND j.expiredAt <= :now))
            ORDER BY j.createdAt DESC
            """)
    Page<Job> findHrJobs(
            @Param("companyId") UUID companyId,
            @Param("search") String search,
            @Param("status") String status,
            @Param("now") Instant now,
            Pageable pageable);
}
