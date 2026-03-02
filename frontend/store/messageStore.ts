import { create } from "zustand";
import { Message } from "@/types/message";
import { messageApi } from "@/lib/api";
import { onSocketEvent, emitSocketEvent } from "@/lib/socket";
import { toast } from "@/components/ui/Toast";

interface MessageState {
  messages: Record<string, Message[]>; // channelId -> messages
  isLoading: boolean;
  error: string | null;
  hasMore: Record<string, boolean>; // channelId -> hasMore
}

interface MessageActions {
  fetchMessages: (channelId: string, limit?: number, offset?: number) => Promise<void>;
  addMessage: (channelId: string, message: Message) => void;
  updateMessage: (channelId: string, messageId: string, content: string) => Promise<void>;
  deleteMessage: (channelId: string, messageId: string) => Promise<void>;
  sendMessage: (channelId: string, content: string) => Promise<Message>;
  markAsRead: (channelId: string) => Promise<void>;
  clearMessages: (channelId: string) => void;
  clearError: () => void;
}

type MessageStore = MessageState & MessageActions;

export const useMessageStore = create<MessageStore>((set, get) => ({
  // State
  messages: {},
  isLoading: false,
  error: null,
  hasMore: {},

  // Actions
  fetchMessages: async (channelId: string, limit: number = 50, offset: number = 0) => {
    set({ isLoading: true, error: null });
    try {
      const response = await messageApi.getMessages(channelId, limit, offset);
      const newMessages = response.messages;

      set((state) => {
        const existingMessages = state.messages[channelId] || [];
        
        // If offset is 0, replace messages (new fetch)
        // Otherwise, prepend (loading older messages)
        const updatedMessages =
          offset === 0
            ? newMessages
            : [...newMessages, ...existingMessages];

        return {
          messages: {
            ...state.messages,
            [channelId]: updatedMessages,
          },
          hasMore: {
            ...state.hasMore,
            [channelId]: newMessages.length === limit,
          },
          isLoading: false,
        };
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to fetch messages";
      set({ error: message, isLoading: false });
    }
  },

  addMessage: (channelId: string, message: Message) => {
    set((state) => {
      const existingMessages = state.messages[channelId] || [];
      // Check if message already exists (avoid duplicates)
      if (existingMessages.some((m) => m.id === message.id)) {
        return state;
      }
      return {
        messages: {
          ...state.messages,
          [channelId]: [...existingMessages, message],
        },
      };
    });
  },

  updateMessage: async (channelId: string, messageId: string, content: string) => {
    try {
      await messageApi.updateMessage(messageId, content);
      set((state) => {
        const messages = state.messages[channelId] || [];
        return {
          messages: {
            ...state.messages,
            [channelId]: messages.map((msg) =>
              msg.id === messageId
                ? { ...msg, content, edited: true, updatedAt: new Date() }
                : msg
            ),
          },
        };
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to update message";
      set({ error: message });
      throw error;
    }
  },

  deleteMessage: async (channelId: string, messageId: string) => {
    try {
      await messageApi.deleteMessage(messageId);
      set((state) => {
        const messages = state.messages[channelId] || [];
        return {
          messages: {
            ...state.messages,
            [channelId]: messages.filter((msg) => msg.id !== messageId),
          },
        };
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to delete message";
      set({ error: message });
      throw error;
    }
  },

  sendMessage: async (channelId: string, content: string) => {
    try {
      // Send via socket for real-time delivery
      // The socket will broadcast the message back via message:received event
      emitSocketEvent("message:send", { channelId, content, type: "text" });
      
      // Don't add message here - it will be added by the socket listener
      // when message:received event is fired
      
      // Return a promise that resolves when socket sends (optimistic)
      // In a real app, you might want to wait for confirmation
      return Promise.resolve();
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to send message";
      set({ error: message });
      toast(message, "error");
      throw error;
    }
  },

  markAsRead: async (channelId: string) => {
    try {
      await messageApi.markAsRead(channelId);
    } catch (error) {
      // Silently fail for read marking
      console.error("Failed to mark as read:", error);
    }
  },

  clearMessages: (channelId: string) => {
    set((state) => {
      const { [channelId]: _, ...rest } = state.messages;
      return { messages: rest };
    });
  },

  clearError: () => {
    set({ error: null });
  },
}));

