// Shared type definitions for OmniChat

export interface User {
  id: string;
  username: string;
  email: string;
  avatar?: string;
  status: 'online' | 'away' | 'busy' | 'offline';
  lastSeen: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface Channel {
  id: string;
  name: string;
  description?: string;
  type: 'public' | 'private';
  createdBy: string; // userId
  members: string[]; // userIds
  createdAt: Date;
  updatedAt: Date;
}

export interface Message {
  id: string;
  channelId: string;
  userId: string;
  content: string;
  type: 'text' | 'system';
  edited: boolean;
  createdAt: Date;
  updatedAt: Date;
  user?: User; // Populated in responses
}

export interface ChannelMember {
  id: string;
  channelId: string;
  userId: string;
  role: 'admin' | 'member';
  joinedAt: Date;
  lastReadAt?: Date;
  unreadCount: number;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface ApiError {
  message: string;
  code?: string;
}

