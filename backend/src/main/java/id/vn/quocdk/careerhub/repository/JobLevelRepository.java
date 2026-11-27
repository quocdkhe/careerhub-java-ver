package id.vn.quocdk.careerhub.repository;

import id.vn.quocdk.careerhub.entity.JobLevel;
import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface JobLevelRepository extends JpaRepository<JobLevel, UUID> {
    List<JobLevel> findAllByOrderByTitleAsc();
}
