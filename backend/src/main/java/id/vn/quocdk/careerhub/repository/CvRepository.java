package id.vn.quocdk.careerhub.repository;

import id.vn.quocdk.careerhub.entity.Cv;
import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CvRepository extends JpaRepository<Cv, UUID> {
    List<Cv> findByUserIdOrderByUpdatedAtDesc(UUID userId);
}
