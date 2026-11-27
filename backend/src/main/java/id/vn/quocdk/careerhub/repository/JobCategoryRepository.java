package id.vn.quocdk.careerhub.repository;

import id.vn.quocdk.careerhub.entity.JobCategory;
import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface JobCategoryRepository extends JpaRepository<JobCategory, UUID> {
    List<JobCategory> findAllByOrderByNameAsc();
}
