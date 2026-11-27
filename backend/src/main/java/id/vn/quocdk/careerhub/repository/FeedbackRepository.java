package id.vn.quocdk.careerhub.repository;

import id.vn.quocdk.careerhub.entity.Feedback;
import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface FeedbackRepository extends JpaRepository<Feedback, UUID> {

    @Query("""
            SELECT f FROM Feedback f
            WHERE (:topic IS NULL OR f.topic = :topic)
              AND (:status IS NULL OR f.status = :status)
            ORDER BY f.createdAt DESC
            """)
    Page<Feedback> findByFilters(
            @Param("topic") String topic,
            @Param("status") String status,
            Pageable pageable);

    @Modifying
    @Query("UPDATE Feedback f SET f.status = 'Seen', f.updatedAt = CURRENT_TIMESTAMP WHERE f.id = :id")
    int markAsSeen(@Param("id") UUID id);
}
