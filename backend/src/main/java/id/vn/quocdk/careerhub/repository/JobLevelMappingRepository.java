package id.vn.quocdk.careerhub.repository;

import id.vn.quocdk.careerhub.entity.JobLevelMapping;
import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface JobLevelMappingRepository
        extends JpaRepository<JobLevelMapping, JobLevelMapping.JobLevelMappingId> {

    @Query("SELECT m FROM JobLevelMapping m JOIN FETCH m.level WHERE m.id.jobId = :jobId")
    List<JobLevelMapping> findByJobIdWithLevel(@Param("jobId") UUID jobId);

    @Query("SELECT m FROM JobLevelMapping m JOIN FETCH m.level WHERE m.id.jobId IN :jobIds")
    List<JobLevelMapping> findByJobIdsWithLevel(@Param("jobIds") List<UUID> jobIds);

    @Modifying
    @Query("DELETE FROM JobLevelMapping m WHERE m.id.jobId = :jobId")
    void deleteByJobId(@Param("jobId") UUID jobId);
}
