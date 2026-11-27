package id.vn.quocdk.careerhub.repository;

import id.vn.quocdk.careerhub.entity.SavedTalent;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface SavedTalentRepository extends JpaRepository<SavedTalent, UUID> {

    @Query("SELECT s FROM SavedTalent s WHERE s.hrUser.id = :hrUserId AND s.resume.id = :resumeId")
    Optional<SavedTalent> findByHrUserIdAndResumeId(
            @Param("hrUserId") UUID hrUserId,
            @Param("resumeId") UUID resumeId);

    @Query("SELECT s FROM SavedTalent s WHERE s.hrUser.id = :hrUserId AND s.resume.id IN :resumeIds")
    List<SavedTalent> findByHrUserIdAndResumeIds(
            @Param("hrUserId") UUID hrUserId,
            @Param("resumeIds") List<UUID> resumeIds);

    @Query(
            value = "SELECT s FROM SavedTalent s JOIN FETCH s.resume WHERE s.hrUser.id = :hrUserId ORDER BY s.createdAt DESC",
            countQuery = "SELECT COUNT(s.id) FROM SavedTalent s WHERE s.hrUser.id = :hrUserId")
    Page<SavedTalent> findSavedByHrUserId(@Param("hrUserId") UUID hrUserId, Pageable pageable);
}
