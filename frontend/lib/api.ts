import { User, AuthResponse } from "@/types/user";
import { Channel } from "@/types/channel";
import { Message } from "@/types/message";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";

class ApiError extends Error {
  constructor(message: string, public status: number, public code?: string) {
    super(message);
    this.name = "ApiError";
  }
}

/**
 * API client for making HTTP requests
 */
async function request<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const url = `${API_URL}${endpoint}`;
  const token =
    typeof window !== "undefined" ? localStorage.getItem("token") : null;

  const headers: HeadersInit = {
    "Content-Type": "application/json",
    ...options.headers,
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(url, {
    ...options,
    headers,
  });

  const data = await response.json();

  if (!response.ok) {
    throw new ApiError(
      data.error || "An error occurred",
      response.status,
      data.code
    );
  }

  return data;
}

/**
 * Auth API methods
 */
export const authApi = {
  /**
   * Register a new user
   */
  async register(
    username: string,
    email: string,
    password: string
  ): Promise<AuthResponse> {
    return request<AuthResponse>("/api/auth/register", {
      method: "POST",
      body: JSON.stringify({ username, email, password }),
    });
  },

  /**
   * Login user
   */
  async login(email: string, password: string): Promise<AuthResponse> {
    return request<AuthResponse>("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
  },

  /**
   * Get current user
   */
  async getMe(): Promise<{ user: User }> {
    return request<{ user: User }>("/api/auth/me");
  },
};

/**
 * Channel API methods
 */
export const channelApi = {
  /**
   * Get all channels for the user
   */
  async getChannels(): Promise<{ channels: Channel[] }> {
    return request<{ channels: Channel[] }>("/api/channels");
  },

  /**
   * Get public channels
   */
  async getPublicChannels(): Promise<{ channels: Channel[] }> {
    return request<{ channels: Channel[] }>("/api/channels/public");
  },

  /**
   * Get channel by ID
   */
  async getChannel(id: string): Promise<{
    channel: Channel & { members: string[]; memberCount: number };
  }> {
    return request<{
      channel: Channel & { members: string[]; memberCount: number };
    }>(`/api/channels/${id}`);
  },

  /**
   * Create a new channel
   */
  async createChannel(
    name: string,
    description?: string,
    type: "public" | "private" = "public"
  ): Promise<{ channel: Channel }> {
    return request<{ channel: Channel }>("/api/channels", {
      method: "POST",
      body: JSON.stringify({ name, description, type }),
    });
  },

  /**
   * Join a channel
   */
  async joinChannel(
    id: string
  ): Promise<{ channel: Channel; message: string }> {
    return request<{ channel: Channel; message: string }>(
      `/api/channels/${id}/join`,
      {
        method: "POST",
      }
    );
  },

  /**
   * Leave a channel
   */
  async leaveChannel(id: string): Promise<{ message: string }> {
    return request<{ message: string }>(`/api/channels/${id}/leave`, {
      method: "POST",
    });
  },
};

/**
 * Message API methods
 */
export const messageApi = {
  /**
   * Get messages for a channel
   */
  async getMessages(
    channelId: string,
    limit: number = 50,
    offset: number = 0
  ): Promise<{ messages: Message[] }> {
    return request<{ messages: Message[] }>(
      `/api/messages/${channelId}?limit=${limit}&offset=${offset}`
    );
  },

  /**
   * Create a new message
   */
  async createMessage(
    channelId: string,
    content: string,
    type: "text" | "system" = "text"
  ): Promise<{ message: Message }> {
    return request<{ message: Message }>("/api/messages", {
      method: "POST",
      body: JSON.stringify({ channelId, content, type }),
    });
  },

  /**
   * Update a message
   */
  async updateMessage(
    id: string,
    content: string
  ): Promise<{ message: Message }> {
    return request<{ message: Message }>(`/api/messages/${id}`, {
      method: "PUT",
      body: JSON.stringify({ content }),
    });
  },

  /**
   * Delete a message
   */
  async deleteMessage(id: string): Promise<{ message: string }> {
    return request<{ message: string }>(`/api/messages/${id}`, {
      method: "DELETE",
    });
  },

  /**
   * Mark channel as read
   */
  async markAsRead(channelId: string): Promise<{ message: string }> {
    return request<{ message: string }>(`/api/messages/${channelId}/read`, {
      method: "POST",
    });
  },
};

/**
 * Direct Message API methods
 */
export const dmApi = {
  /**
   * Get all DM conversations
   */
  async getConversations(): Promise<{
    conversations: Array<{
      userId: string;
      username: string;
      email: string;
      avatar: string | null;
      lastMessage: string;
      lastMessageAt: Date;
      unreadCount: number;
    }>;
  }> {
    return request<{
      conversations: Array<{
        userId: string;
        username: string;
        email: string;
        avatar: string | null;
        lastMessage: string;
        lastMessageAt: Date;
        unreadCount: number;
      }>;
    }>("/api/dms/conversations");
  },

  /**
   * Get messages for a DM conversation
   */
  async getMessages(
    userId: string,
    limit: number = 50,
    offset: number = 0
  ): Promise<{ messages: Message[] }> {
    return request<{ messages: Message[] }>(
      `/api/dms/conversations/${userId}/messages?limit=${limit}&offset=${offset}`
    );
  },

  /**
   * Send a direct message
   */
  async sendMessage(
    recipientId: string,
    content: string
  ): Promise<{ message: Message }> {
    return request<{ message: Message }>("/api/dms/send", {
      method: "POST",
      body: JSON.stringify({ recipientId, content }),
    });
  },
};

/**
 * User API methods
 */
export const userApi = {
  /**
   * Get all users
   */
  async getAllUsers(): Promise<{ users: User[] }> {
    return request<{ users: User[] }>("/api/users");
  },
};

/**
 * Search API methods
 */
export const searchApi = {
  /**
   * Search messages
   */
  async searchMessages(
    query: string,
    channelId?: string,
    limit: number = 20
  ): Promise<{ messages: Message[]; query: string }> {
    const params = new URLSearchParams({
      q: query,
      limit: limit.toString(),
    });
    if (channelId) {
      params.append("channelId", channelId);
    }
    return request<{ messages: Message[]; query: string }>(
      `/api/search/messages?${params.toString()}`
    );
  },

  /**
   * Search channels
   */
  async searchChannels(
    query: string,
    limit: number = 20
  ): Promise<{ channels: Channel[]; query: string }> {
    const params = new URLSearchParams({
      q: query,
      limit: limit.toString(),
    });
    return request<{ channels: Channel[]; query: string }>(
      `/api/search/channels?${params.toString()}`
    );
  },
};

export { ApiError };
