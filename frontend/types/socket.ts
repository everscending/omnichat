import { Message } from "./message";
import { Channel } from "./channel";
import { User } from "./user";

// Socket event payloads
export interface SocketEvents {
  // Client to Server
  authenticate: { token: string };
  "message:send": {
    channelId: string;
    content: string;
    type?: "text" | "system";
  };
  "dm:send": { recipientId: string; content: string };
  "typing:start": { channelId: string };
  "typing:stop": { channelId: string };
  "dm:typing:start": { recipientId: string };
  "dm:typing:stop": { recipientId: string };
  "presence:update": { status: "online" | "away" | "busy" | "offline" };

  // Server to Client
  authenticated: { user: User };
  unauthorized: { message: string };
  "message:received": Message;
  "dm:received": Message;
  "message:updated": { id: string; content: string; updatedAt: Date };
  "message:deleted": { id: string; channelId: string };
  "typing:indicator": {
    channelId: string;
    userId: string;
    username: string;
    isTyping: boolean;
  };
  "dm:typing:indicator": {
    recipientId: string;
    userId: string;
    username: string;
    isTyping: boolean;
  };
  "channel:created": Channel;
  "channel:updated": Channel;
  "channel:deleted": { channelId: string };
  "channel:joined": { channelId: string; userId: string };
  "channel:left": { channelId: string; userId: string };
  "presence:changed": {
    userId: string;
    status: "online" | "away" | "busy" | "offline";
  };
  "user:online": { userId: string };
  "user:offline": { userId: string };
  "notification:new": {
    type: string;
    channelId: string;
    message: string;
    unreadCount: number;
  };
}
