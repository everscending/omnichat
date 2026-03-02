import { create } from "zustand";
import { Message } from "@/types/message";
import { User } from "@/types/user";
import { dmApi } from "@/lib/api";
import { emitSocketEvent } from "@/lib/socket";

interface DMConversation {
  userId: string;
  username: string;
  email: string;
  avatar: string | null;
  lastMessage: string;
  lastMessageAt: Date;
  unreadCount: number;
}

interface DMState {
  conversations: DMConversation[];
  activeConversation: string | null; // userId of the other person
  messages: Record<string, Message[]>; // key: userId, value: messages
  isLoading: boolean;
  error: string | null;
}

interface DMActions {
  fetchConversations: () => Promise<void>;
  fetchMessages: (userId: string, limit?: number, offset?: number) => Promise<void>;
  sendMessage: (recipientId: string, content: string) => Promise<void>;
  setActiveConversation: (userId: string | null) => void;
  addMessage: (recipientId: string, message: Message) => void;
  clearError: () => void;
}

type DMStore = DMState & DMActions;

export const useDMStore = create<DMStore>((set, get) => ({
  // State
  conversations: [],
  activeConversation: null,
  messages: {},
  isLoading: false,
  error: null,

  // Actions
  fetchConversations: async () => {
    set({ isLoading: true, error: null });
    try {
      const response = await dmApi.getConversations();
      set({ conversations: response.conversations, isLoading: false });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to fetch conversations";
      set({ error: message, isLoading: false });
    }
  },

  fetchMessages: async (userId: string, limit: number = 50, offset: number = 0) => {
    set({ isLoading: true, error: null });
    try {
      const response = await dmApi.getMessages(userId, limit, offset);
      const newMessages = response.messages;

      set((state) => {
        const existingMessages = state.messages[userId] || [];
        
        // If offset is 0, replace messages (new fetch)
        // Otherwise, prepend (loading older messages)
        const updatedMessages =
          offset === 0
            ? newMessages
            : [...newMessages, ...existingMessages];

        return {
          messages: {
            ...state.messages,
            [userId]: updatedMessages,
          },
          isLoading: false,
        };
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to fetch messages";
      set({ error: message, isLoading: false });
    }
  },

  sendMessage: async (recipientId: string, content: string) => {
    try {
      // Send via socket for real-time delivery
      emitSocketEvent("dm:send", { recipientId, content });
      
      // Don't add message here - it will be added by the socket listener
      // when dm:received event is fired
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to send message";
      set({ error: message });
      throw error;
    }
  },

  setActiveConversation: (userId: string | null) => {
    set({ activeConversation: userId });
    // Fetch messages if not already loaded
    if (userId && !get().messages[userId]) {
      get().fetchMessages(userId);
    }
  },

  addMessage: (recipientId: string, message: Message) => {
    set((state) => {
      const existingMessages = state.messages[recipientId] || [];
      // Check if message already exists (avoid duplicates)
      if (existingMessages.some((m) => m.id === message.id)) {
        return state;
      }
      return {
        messages: {
          ...state.messages,
          [recipientId]: [...existingMessages, message],
        },
      };
    });
  },

  clearError: () => {
    set({ error: null });
  },
}));

