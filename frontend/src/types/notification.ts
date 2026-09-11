import { PageResult } from "./base";

export type NotificationType =
  | "NewMessage"
  | "CvParsed"
  | "NewApplication"
  | "ScoreCompleted"
  | "ApplicationStatusChanged";

export interface NotificationDto {
  id: string;
  recipientId: string;
  type: NotificationType;
  title: string;
  subtitle: string | null;
  link: string | null;
  isRead: boolean;
  createdAt: string;
}

export interface NotificationListDto {
  notifications: PageResult<NotificationDto>;
  unreadCount: number;
}
