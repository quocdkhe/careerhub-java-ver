package id.vn.quocdk.careerhub.service.impl;

import id.vn.quocdk.careerhub.dto.response.ConversationSummaryResponse;
import id.vn.quocdk.careerhub.dto.response.MessageResponse;
import id.vn.quocdk.careerhub.dto.response.PageResponse;
import id.vn.quocdk.careerhub.entity.Application;
import id.vn.quocdk.careerhub.entity.Company;
import id.vn.quocdk.careerhub.entity.Conversation;
import id.vn.quocdk.careerhub.entity.Message;
import id.vn.quocdk.careerhub.entity.Resume;
import id.vn.quocdk.careerhub.entity.User;
import id.vn.quocdk.careerhub.entity.UserRole;
import id.vn.quocdk.careerhub.exception.UnauthorizedAccessException;
import id.vn.quocdk.careerhub.repository.CompanyRepository;
import id.vn.quocdk.careerhub.repository.ConversationRepository;
import id.vn.quocdk.careerhub.repository.MessageRepository;
import id.vn.quocdk.careerhub.repository.ResumeRepository;
import id.vn.quocdk.careerhub.repository.UserRepository;
import id.vn.quocdk.careerhub.service.ChatService;
import jakarta.persistence.EntityManager;
import jakarta.persistence.TypedQuery;
import java.time.Instant;
import java.util.ArrayList;
import java.util.Collections;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.NoSuchElementException;
import java.util.UUID;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;

@Service
public class ChatServiceImpl implements ChatService {

    private static final Logger log = LoggerFactory.getLogger(ChatServiceImpl.class);

    private final UserRepository userRepository;
    private final CompanyRepository companyRepository;
    private final ConversationRepository conversationRepository;
    private final MessageRepository messageRepository;
    private final ResumeRepository resumeRepository;
    private final EntityManager entityManager;
    private final SimpMessagingTemplate messagingTemplate;

    public ChatServiceImpl(
            UserRepository userRepository,
            CompanyRepository companyRepository,
            ConversationRepository conversationRepository,
            MessageRepository messageRepository,
            ResumeRepository resumeRepository,
            EntityManager entityManager,
            SimpMessagingTemplate messagingTemplate) {
        this.userRepository = userRepository;
        this.companyRepository = companyRepository;
        this.conversationRepository = conversationRepository;
        this.messageRepository = messageRepository;
        this.resumeRepository = resumeRepository;
        this.entityManager = entityManager;
        this.messagingTemplate = messagingTemplate;
    }

    @Override
    @Transactional
    public ConversationSummaryResponse startConversation(UUID userId, UUID applicationId) {
        User user = requireUser(userId);
        List<Application> apps = entityManager.createQuery(
                        """
                        SELECT a FROM Application a
                        JOIN FETCH a.job j
                        LEFT JOIN FETCH a.resume r
                        LEFT JOIN FETCH r.user
                        WHERE a.id = :id
                        """,
                        Application.class)
                .setParameter("id", applicationId)
                .setMaxResults(1)
                .getResultList();
        if (apps.isEmpty()) {
            throw new NoSuchElementException("Không tìm thấy đơn ứng tuyển");
        }
        Application app = apps.get(0);
        if (app.getResume() == null || app.getResume().getUser() == null) {
            throw new IllegalArgumentException("Đơn ứng tuyển không có hồ sơ ứng viên hợp lệ");
        }

        UUID candidateId;
        UUID companyId;
        boolean isHr = user.getRole() == UserRole.HR;

        if (isHr) {
            if (user.getCompany() == null) {
                throw new UnauthorizedAccessException("Tài khoản HR chưa được liên kết với công ty");
            }
            if (!app.getJob().getCompany().getId().equals(user.getCompany().getId())) {
                throw new UnauthorizedAccessException("Không có quyền mở cuộc trò chuyện cho đơn ứng tuyển này");
            }
            candidateId = app.getResume().getUser().getId();
            companyId = user.getCompany().getId();
        } else if (user.getRole() == UserRole.CANDIDATE) {
            if (!app.getResume().getUser().getId().equals(userId)) {
                throw new UnauthorizedAccessException("Không có quyền mở cuộc trò chuyện cho đơn ứng tuyển này");
            }
            candidateId = userId;
            companyId = app.getJob().getCompany().getId();
        } else {
            throw new UnauthorizedAccessException("Không có quyền mở cuộc trò chuyện");
        }

        return getOrCreateSummary(candidateId, companyId, isHr);
    }

    @Override
    @Transactional
    public ConversationSummaryResponse startConversationWithTalent(UUID hrUserId, UUID resumeId) {
        User user = requireUser(hrUserId);
        if (user.getCompany() == null) {
            throw new UnauthorizedAccessException("Tài khoản HR chưa được liên kết với công ty");
        }
        Resume resume = resumeRepository.findById(resumeId)
                .filter(Resume::isPublic)
                .orElseThrow(() -> new NoSuchElementException("Không tìm thấy hồ sơ ứng viên"));
        return getOrCreateSummary(resume.getUser().getId(), user.getCompany().getId(), true);
    }

    @Override
    @Transactional(readOnly = true)
    public PageResponse<ConversationSummaryResponse> getConversationsForHr(
            UUID hrUserId, String search, int page, int pageSize) {
        validatePagination(page, pageSize);
        User hrUser = requireUser(hrUserId);
        if (hrUser.getCompany() == null) {
            throw new UnauthorizedAccessException("Tài khoản HR chưa được liên kết với công ty");
        }
        UUID companyId = hrUser.getCompany().getId();
        String trimmed = (search == null || search.isBlank()) ? null : search.trim();

        String where = " WHERE c.company.id = :companyId"
                + (trimmed != null ? " AND LOWER(c.candidate.name) LIKE LOWER(CONCAT('%', CAST(:search AS string), '%'))" : "");

        TypedQuery<Long> countQ = entityManager.createQuery("SELECT COUNT(c.id) FROM Conversation c" + where, Long.class)
                .setParameter("companyId", companyId);
        TypedQuery<Conversation> dataQ = entityManager.createQuery(
                        "SELECT c FROM Conversation c JOIN FETCH c.candidate JOIN FETCH c.company" + where
                                + " ORDER BY COALESCE(c.lastMessageAt, c.createdAt) DESC",
                        Conversation.class)
                .setParameter("companyId", companyId);
        if (trimmed != null) {
            countQ.setParameter("search", trimmed);
            dataQ.setParameter("search", trimmed);
        }
        long totalCount = countQ.getSingleResult();
        dataQ.setFirstResult((page - 1) * pageSize);
        dataQ.setMaxResults(pageSize);

        List<Conversation> conversations = dataQ.getResultList();
        Map<UUID, Message> lastMessages = getLastMessages(conversations);

        List<ConversationSummaryResponse> items = conversations.stream()
                .map(c -> {
                    Message last = lastMessages.get(c.getId());
                    boolean hasUnread = c.getLastMessageAt() != null
                            && (c.getHrLastReadAt() == null || c.getLastMessageAt().isAfter(c.getHrLastReadAt()));
                    return ConversationSummaryResponse.builder()
                            .id(c.getId())
                            .companyId(c.getCompany().getId())
                            .otherPartyName(c.getCandidate().getName())
                            .otherPartyAvatar(c.getCandidate().getAvatar())
                            .companyName("")
                            .lastMessagePreview(last != null ? last.getContent() : null)
                            .lastMessageAt(c.getLastMessageAt())
                            .hasUnread(hasUnread)
                            .build();
                })
                .toList();

        return new PageResponse<>(items, page, pageSize, totalCount);
    }

    @Override
    @Transactional(readOnly = true)
    public PageResponse<ConversationSummaryResponse> getConversationsForCandidate(
            UUID candidateUserId, String search, int page, int pageSize) {
        validatePagination(page, pageSize);
        requireUser(candidateUserId);
        String trimmed = (search == null || search.isBlank()) ? null : search.trim();

        String where = " WHERE c.candidate.id = :candidateId"
                + (trimmed != null
                        ? " AND (LOWER(c.company.name) LIKE LOWER(CONCAT('%', CAST(:search AS string), '%'))"
                                + " OR EXISTS (SELECT 1 FROM User u WHERE u.company.id = c.company.id AND u.role = :hrRole"
                                + " AND LOWER(u.name) LIKE LOWER(CONCAT('%', CAST(:search AS string), '%'))))"
                        : "");

        TypedQuery<Long> countQ = entityManager.createQuery("SELECT COUNT(c.id) FROM Conversation c" + where, Long.class)
                .setParameter("candidateId", candidateUserId);
        TypedQuery<Conversation> dataQ = entityManager.createQuery(
                        "SELECT c FROM Conversation c JOIN FETCH c.candidate JOIN FETCH c.company" + where
                                + " ORDER BY COALESCE(c.lastMessageAt, c.createdAt) DESC",
                        Conversation.class)
                .setParameter("candidateId", candidateUserId);
        if (trimmed != null) {
            countQ.setParameter("search", trimmed).setParameter("hrRole", UserRole.HR);
            dataQ.setParameter("search", trimmed).setParameter("hrRole", UserRole.HR);
        }
        long totalCount = countQ.getSingleResult();
        dataQ.setFirstResult((page - 1) * pageSize);
        dataQ.setMaxResults(pageSize);

        List<Conversation> conversations = dataQ.getResultList();
        Map<UUID, Message> lastMessages = getLastMessages(conversations);
        Map<UUID, User> firstHrs = getFirstHrByCompanies(conversations);

        List<ConversationSummaryResponse> items = conversations.stream()
                .map(c -> {
                    Message last = lastMessages.get(c.getId());
                    User firstHr = firstHrs.get(c.getCompany().getId());
                    boolean hasUnread = c.getLastMessageAt() != null
                            && (c.getCandidateLastReadAt() == null
                                    || c.getLastMessageAt().isAfter(c.getCandidateLastReadAt()));
                    return ConversationSummaryResponse.builder()
                            .id(c.getId())
                            .companyId(c.getCompany().getId())
                            .otherPartyName(firstHr != null ? firstHr.getName() : c.getCompany().getName())
                            .otherPartyAvatar(firstHr != null ? firstHr.getAvatar() : c.getCompany().getLogoUrl())
                            .companyName(c.getCompany().getName())
                            .lastMessagePreview(last != null ? last.getContent() : null)
                            .lastMessageAt(c.getLastMessageAt())
                            .hasUnread(hasUnread)
                            .build();
                })
                .toList();

        return new PageResponse<>(items, page, pageSize, totalCount);
    }

    @Override
    @Transactional(readOnly = true)
    public PageResponse<MessageResponse> getMessages(UUID userId, UUID conversationId, int page, int pageSize) {
        validatePagination(page, pageSize);
        User user = requireUser(userId);
        Conversation conv = requireAuthorizedConversation(user, conversationId, "Không có quyền truy cập cuộc trò chuyện này");

        long totalCount = entityManager.createQuery(
                        "SELECT COUNT(m.id) FROM Message m WHERE m.conversation.id = :cid", Long.class)
                .setParameter("cid", conv.getId())
                .getSingleResult();

        List<Message> descPage = entityManager.createQuery(
                        "SELECT m FROM Message m JOIN FETCH m.sender WHERE m.conversation.id = :cid ORDER BY m.createdAt DESC",
                        Message.class)
                .setParameter("cid", conv.getId())
                .setFirstResult((page - 1) * pageSize)
                .setMaxResults(pageSize)
                .getResultList();

        // Return chronological order (oldest -> newest) inside the page, matching .NET
        List<Message> asc = new ArrayList<>(descPage);
        Collections.reverse(asc);

        List<MessageResponse> items = asc.stream()
                .map(m -> toMessageResponse(m, m.getSender().getRole()))
                .toList();
        return new PageResponse<>(items, page, pageSize, totalCount);
    }

    @Override
    @Transactional
    public MessageResponse sendMessage(UUID userId, UUID conversationId, String content) {
        User user = requireUser(userId);
        if (content == null || content.isBlank()) {
            throw new IllegalArgumentException("Nội dung tin nhắn không được để trống");
        }
        Conversation conv = requireAuthorizedConversation(user, conversationId, "Không có quyền gửi tin nhắn trong cuộc trò chuyện này");

        boolean isHrSender = user.getRole() == UserRole.HR;
        Message saved = messageRepository.save(Message.builder()
                .conversation(conv)
                .sender(user)
                .content(content.trim())
                .build());

        Instant now = saved.getCreatedAt() != null ? saved.getCreatedAt() : Instant.now();
        conv.setLastMessageAt(now);
        if (isHrSender) {
            conv.setHrLastReadAt(Instant.now());
        } else {
            conv.setCandidateLastReadAt(Instant.now());
        }
        conversationRepository.save(conv);

        MessageResponse dto = toMessageResponse(saved, user.getRole());

        List<UUID> recipientIds = isHrSender
                ? List.of(conv.getCandidate().getId())
                : findAllHrIdsByCompany(conv.getCompany().getId());

        runAfterCommit(() -> {
            try {
                messagingTemplate.convertAndSend("/topic/conversations/" + conversationId, dto);
                for (UUID recipientId : recipientIds) {
                    messagingTemplate.convertAndSend("/topic/users/" + recipientId + "/chat-ping", "NewMessage");
                }
            } catch (Exception ex) {
                log.warn("Failed to broadcast chat message {} over WebSocket", saved.getId(), ex);
            }
        });

        return dto;
    }

    @Override
    @Transactional
    public void markAsRead(UUID userId, UUID conversationId) {
        User user = requireUser(userId);
        Conversation conv = requireAuthorizedConversation(user, conversationId, "Không có quyền cập nhật cuộc trò chuyện này");
        Instant now = Instant.now();
        if (user.getRole() == UserRole.HR) {
            conv.setHrLastReadAt(now);
        } else {
            conv.setCandidateLastReadAt(now);
        }
        conversationRepository.save(conv);
    }

    @Override
    @Transactional(readOnly = true)
    public int getUnreadMessageCount(UUID userId) {
        User user = requireUser(userId);
        if (user.getRole() == UserRole.HR) {
            return user.getCompany() != null
                    ? (int) messageRepository.countUnreadForCompany(user.getCompany().getId())
                    : 0;
        }
        if (user.getRole() == UserRole.CANDIDATE) {
            return (int) messageRepository.countUnreadForCandidate(userId);
        }
        return 0;
    }

    private ConversationSummaryResponse getOrCreateSummary(UUID candidateId, UUID companyId, boolean isHr) {
        Conversation conv = conversationRepository.findByCandidateIdAndCompanyId(candidateId, companyId)
                .orElseGet(() -> {
                    User candidate = requireUser(candidateId);
                    Company company = companyRepository.findById(companyId)
                            .orElseThrow(() -> new NoSuchElementException("Không tìm thấy công ty"));
                    return conversationRepository.save(Conversation.builder()
                            .candidate(candidate)
                            .company(company)
                            .build());
                });

        Conversation detail = conversationRepository.findDetailById(conv.getId())
                .orElseThrow(() -> new NoSuchElementException("Không thể khởi tạo cuộc trò chuyện"));

        List<Message> latest = entityManager.createQuery(
                        "SELECT m FROM Message m WHERE m.conversation.id = :cid ORDER BY m.createdAt DESC",
                        Message.class)
                .setParameter("cid", detail.getId())
                .setMaxResults(1)
                .getResultList();
        Message lastMessage = latest.isEmpty() ? null : latest.get(0);

        User firstHr = isHr ? null : findFirstHrUserByCompany(detail.getCompany().getId());
        boolean hasUnread = detail.getLastMessageAt() != null
                && (isHr
                        ? (detail.getHrLastReadAt() == null
                                || detail.getLastMessageAt().isAfter(detail.getHrLastReadAt()))
                        : (detail.getCandidateLastReadAt() == null
                                || detail.getLastMessageAt().isAfter(detail.getCandidateLastReadAt())));

        return ConversationSummaryResponse.builder()
                .id(detail.getId())
                .companyId(detail.getCompany().getId())
                .otherPartyName(
                        isHr ? detail.getCandidate().getName()
                                : (firstHr != null ? firstHr.getName() : detail.getCompany().getName()))
                .otherPartyAvatar(
                        isHr ? detail.getCandidate().getAvatar()
                                : (firstHr != null ? firstHr.getAvatar() : detail.getCompany().getLogoUrl()))
                .companyName(isHr ? "" : detail.getCompany().getName())
                .lastMessagePreview(lastMessage != null ? lastMessage.getContent() : null)
                .lastMessageAt(detail.getLastMessageAt())
                .hasUnread(hasUnread)
                .build();
    }

    private User requireUser(UUID userId) {
        return userRepository.findById(userId)
                .orElseThrow(() -> new NoSuchElementException("Không tìm thấy người dùng"));
    }

    private Conversation requireAuthorizedConversation(User user, UUID conversationId, String deniedMessage) {
        Conversation conv = conversationRepository.findDetailById(conversationId)
                .orElseThrow(() -> new NoSuchElementException("Không tìm thấy cuộc trò chuyện"));
        boolean authorized = conv.getCandidate().getId().equals(user.getId())
                || (user.getRole() == UserRole.HR
                        && user.getCompany() != null
                        && conv.getCompany().getId().equals(user.getCompany().getId()));
        if (!authorized) {
            throw new UnauthorizedAccessException(deniedMessage);
        }
        return conv;
    }

    private Map<UUID, Message> getLastMessages(List<Conversation> conversations) {
        if (conversations.isEmpty()) {
            return Collections.emptyMap();
        }
        List<UUID> ids = conversations.stream().map(Conversation::getId).toList();
        List<Message> messages = entityManager.createQuery(
                        """
                        SELECT m FROM Message m
                        WHERE m.conversation.id IN :ids
                          AND m.createdAt = (
                              SELECT MAX(m2.createdAt) FROM Message m2 WHERE m2.conversation.id = m.conversation.id
                          )
                        """,
                        Message.class)
                .setParameter("ids", ids)
                .getResultList();
        Map<UUID, Message> map = new HashMap<>();
        for (Message m : messages) {
            map.putIfAbsent(m.getConversation().getId(), m);
        }
        return map;
    }

    private Map<UUID, User> getFirstHrByCompanies(List<Conversation> conversations) {
        if (conversations.isEmpty()) {
            return Collections.emptyMap();
        }
        List<UUID> companyIds = conversations.stream()
                .map(c -> c.getCompany().getId())
                .distinct()
                .toList();
        List<User> hrs = entityManager.createQuery(
                        "SELECT u FROM User u WHERE u.role = :role AND u.company.id IN :cids ORDER BY u.createdAt ASC",
                        User.class)
                .setParameter("role", UserRole.HR)
                .setParameter("cids", companyIds)
                .getResultList();
        Map<UUID, User> map = new HashMap<>();
        for (User u : hrs) {
            map.putIfAbsent(u.getCompany().getId(), u);
        }
        return map;
    }

    private User findFirstHrUserByCompany(UUID companyId) {
        List<User> hrs = entityManager.createQuery(
                        "SELECT u FROM User u WHERE u.role = :role AND u.company.id = :cid ORDER BY u.createdAt ASC",
                        User.class)
                .setParameter("role", UserRole.HR)
                .setParameter("cid", companyId)
                .setMaxResults(1)
                .getResultList();
        return hrs.isEmpty() ? null : hrs.get(0);
    }

    private List<UUID> findAllHrIdsByCompany(UUID companyId) {
        return entityManager.createQuery(
                        "SELECT u.id FROM User u WHERE u.role = :role AND u.company.id = :cid",
                        UUID.class)
                .setParameter("role", UserRole.HR)
                .setParameter("cid", companyId)
                .getResultList();
    }

    private static void runAfterCommit(Runnable action) {
        if (TransactionSynchronizationManager.isSynchronizationActive()) {
            TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
                @Override
                public void afterCommit() {
                    action.run();
                }
            });
        } else {
            action.run();
        }
    }

    private static MessageResponse toMessageResponse(Message m, UserRole senderRole) {
        return MessageResponse.builder()
                .id(m.getId())
                .conversationId(m.getConversation().getId())
                .senderId(m.getSender().getId())
                .senderRole(senderRole != null ? senderRole.getLabel() : UserRole.CANDIDATE.getLabel())
                .content(m.getContent())
                .createdAt(m.getCreatedAt())
                .build();
    }

    private static void validatePagination(int page, int pageSize) {
        if (page < 1) {
            throw new IllegalArgumentException("Page must be greater than 0");
        }
        if (pageSize < 1) {
            throw new IllegalArgumentException("Page size must be greater than 0");
        }
    }
}
