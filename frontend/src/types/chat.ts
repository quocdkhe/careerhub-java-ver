import { UserRole } from "./user";

export interface ConversationSummaryDto {
  id: string;
  applicationId: string | null;
  companyId: string;
  jobTitle: string | null;
  otherPartyName: string;
  otherPartyAvatar: string | null;
  companyName: string;
  lastMessagePreview: string | null;
  lastMessageAt: string | null;
  hasUnread: boolean;
}

export interface MessageDto {
  id: string;
  conversationId: string;
  senderId: string;
  senderRole: UserRole;
  content: string;
  createdAt: string;
  /** Client-only: marks an optimistic message while it is being sent or after it failed. Never set by the backend. */
  status?: "pending" | "failed";
}

export interface SendMessageRequestDto {
  content: string;
}
