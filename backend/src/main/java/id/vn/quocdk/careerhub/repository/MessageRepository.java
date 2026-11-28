package id.vn.quocdk.careerhub.repository;

import id.vn.quocdk.careerhub.entity.Message;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface MessageRepository extends JpaRepository<Message, UUID> {

    @Query("""
            SELECT COUNT(m.id) FROM Message m
            WHERE m.conversation.candidate.id = :candidateId
              AND m.sender.id <> :candidateId
              AND (m.conversation.candidateLastReadAt IS NULL OR m.createdAt > m.conversation.candidateLastReadAt)
            """)
    long countUnreadForCandidate(@Param("candidateId") UUID candidateId);

    @Query("""
            SELECT COUNT(m.id) FROM Message m
            WHERE m.conversation.company.id = :companyId
              AND m.sender.id = m.conversation.candidate.id
              AND (m.conversation.hrLastReadAt IS NULL OR m.createdAt > m.conversation.hrLastReadAt)
            """)
    long countUnreadForCompany(@Param("companyId") UUID companyId);
}
