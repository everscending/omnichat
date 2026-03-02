import { User } from "./user";

export interface Message {
  id: string;
  channelId?: string;
  recipientId?: string;
  userId: string;
  content: string;
  type: "text" | "system";
  edited: boolean;
  createdAt: Date;
  updatedAt: Date;
  user?: User;
}
