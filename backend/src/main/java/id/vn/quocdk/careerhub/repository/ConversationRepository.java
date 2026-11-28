package id.vn.quocdk.careerhub.repository;

import id.vn.quocdk.careerhub.entity.Conversation;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface ConversationRepository extends JpaRepository<Conversation, UUID> {

    Optional<Conversation> findByCandidateIdAndCompanyId(UUID candidateId, UUID companyId);

    @Query("""
            SELECT c FROM Conversation c
            JOIN FETCH c.candidate
            JOIN FETCH c.company
            WHERE c.id = :id
            """)
    Optional<Conversation> findDetailById(@Param("id") UUID id);
}
