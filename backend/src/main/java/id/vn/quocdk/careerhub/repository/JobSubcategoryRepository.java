package id.vn.quocdk.careerhub.repository;

import id.vn.quocdk.careerhub.entity.JobSubcategory;
import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface JobSubcategoryRepository extends JpaRepository<JobSubcategory, UUID> {
    List<JobSubcategory> findAllByOrderByNameAsc();
}
