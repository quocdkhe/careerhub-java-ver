package id.vn.quocdk.careerhub.config;

import id.vn.quocdk.careerhub.entity.Conversation;
import id.vn.quocdk.careerhub.entity.User;
import id.vn.quocdk.careerhub.entity.UserRole;
import id.vn.quocdk.careerhub.repository.ConversationRepository;
import id.vn.quocdk.careerhub.repository.UserRepository;
import id.vn.quocdk.careerhub.security.UserPrincipal;
import java.security.Principal;
import java.util.UUID;
import org.springframework.context.annotation.Configuration;
import org.springframework.messaging.Message;
import org.springframework.messaging.MessageChannel;
import org.springframework.messaging.simp.config.ChannelRegistration;
import org.springframework.messaging.simp.config.MessageBrokerRegistry;
import org.springframework.messaging.simp.stomp.StompCommand;
import org.springframework.messaging.simp.stomp.StompHeaderAccessor;
import org.springframework.messaging.support.ChannelInterceptor;
import org.springframework.messaging.support.MessageHeaderAccessor;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.Authentication;
import org.springframework.web.socket.config.annotation.EnableWebSocketMessageBroker;
import org.springframework.web.socket.config.annotation.StompEndpointRegistry;
import org.springframework.web.socket.config.annotation.WebSocketMessageBrokerConfigurer;

@Configuration
@EnableWebSocketMessageBroker
public class WebSocketConfig implements WebSocketMessageBrokerConfigurer {

    private static final String TOPIC_USERS_PREFIX = "/topic/users/";
    private static final String TOPIC_CONVERSATIONS_PREFIX = "/topic/conversations/";

    private final ConversationRepository conversationRepository;
    private final UserRepository userRepository;

    public WebSocketConfig(ConversationRepository conversationRepository, UserRepository userRepository) {
        this.conversationRepository = conversationRepository;
        this.userRepository = userRepository;
    }

    @Override
    public void configureMessageBroker(MessageBrokerRegistry registry) {
        registry.enableSimpleBroker("/topic");
        registry.setApplicationDestinationPrefixes("/app");
    }

    @Override
    public void registerStompEndpoints(StompEndpointRegistry registry) {
        registry.addEndpoint("/ws").setAllowedOriginPatterns("*");
        registry.addEndpoint("/ws").setAllowedOriginPatterns("*").withSockJS();
    }

    @Override
    public void configureClientInboundChannel(ChannelRegistration registration) {
        registration.interceptors(new ChannelInterceptor() {
            @Override
            public Message<?> preSend(Message<?> message, MessageChannel channel) {
                StompHeaderAccessor accessor = MessageHeaderAccessor.getAccessor(message, StompHeaderAccessor.class);
                if (accessor != null && StompCommand.SUBSCRIBE.equals(accessor.getCommand())) {
                    authorizeSubscription(accessor.getUser(), accessor.getDestination());
                }
                return message;
            }
        });
    }

    private void authorizeSubscription(Principal userPrincipal, String destination) {
        if (!(userPrincipal instanceof Authentication auth)
                || !(auth.getPrincipal() instanceof UserPrincipal principal)) {
            throw new AccessDeniedException("Unauthenticated WebSocket subscription");
        }
        if (destination == null) {
            throw new AccessDeniedException("Missing subscription destination");
        }

        if (destination.startsWith(TOPIC_USERS_PREFIX)) {
            String rest = destination.substring(TOPIC_USERS_PREFIX.length());
            int slashIdx = rest.indexOf('/');
            String userIdStr = slashIdx >= 0 ? rest.substring(0, slashIdx) : rest;
            UUID targetUserId = parseUuid(userIdStr);
            if (!principal.id().equals(targetUserId)) {
                throw new AccessDeniedException("Cannot subscribe to another user's topic");
            }
            return;
        }

        if (destination.startsWith(TOPIC_CONVERSATIONS_PREFIX)) {
            String convIdStr = destination.substring(TOPIC_CONVERSATIONS_PREFIX.length());
            UUID conversationId = parseUuid(convIdStr);
            Conversation conv = conversationRepository.findDetailById(conversationId)
                    .orElseThrow(() -> new AccessDeniedException("Conversation not found"));

            boolean isCandidate = conv.getCandidate().getId().equals(principal.id());
            boolean isCompanyHr = false;
            if (!isCandidate && "HR".equalsIgnoreCase(principal.role())) {
                User hrUser = userRepository.findById(principal.id()).orElse(null);
                isCompanyHr = hrUser != null
                        && hrUser.getRole() == UserRole.HR
                        && hrUser.getCompany() != null
                        && conv.getCompany().getId().equals(hrUser.getCompany().getId());
            }
            if (!isCandidate && !isCompanyHr) {
                throw new AccessDeniedException("Not authorized to subscribe to this conversation");
            }
        }
    }

    private static UUID parseUuid(String raw) {
        try {
            return UUID.fromString(raw);
        } catch (IllegalArgumentException ex) {
            throw new AccessDeniedException("Invalid topic identifier");
        }
    }
}
