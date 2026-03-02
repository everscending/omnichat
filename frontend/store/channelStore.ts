import { create } from "zustand";
import { Channel } from "@/types/channel";
import { channelApi } from "@/lib/api";
import { toast } from "@/components/ui/Toast";
import { channelNameToSlug } from "@/lib/slug";

interface ChannelState {
  channels: Channel[];
  activeChannel: Channel | null;
  isLoading: boolean;
  error: string | null;
}

interface ChannelActions {
  fetchChannels: () => Promise<void>;
  setActiveChannel: (channel: Channel | null) => void;
  addChannel: (channel: Channel) => void;
  updateChannel: (channelId: string, updates: Partial<Channel>) => void;
  removeChannel: (channelId: string) => void;
  createChannel: (name: string, description?: string, type?: "public" | "private") => Promise<Channel>;
  joinChannel: (channelId: string) => Promise<void>;
  leaveChannel: (channelId: string) => Promise<void>;
  clearError: () => void;
}

type ChannelStore = ChannelState & ChannelActions;

export const useChannelStore = create<ChannelStore>((set, get) => ({
  // State
  channels: [],
  activeChannel: null,
  isLoading: false,
  error: null,

  // Actions
  fetchChannels: async () => {
    set({ isLoading: true, error: null });
    try {
      const response = await channelApi.getChannels();
      set({ channels: response.channels, isLoading: false });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to fetch channels";
      set({ error: message, isLoading: false });
    }
  },

  setActiveChannel: (channel: Channel | null) => {
    set({ activeChannel: channel });
  },

  addChannel: (channel: Channel) => {
    set((state) => ({
      channels: [...state.channels, channel],
    }));
  },

  updateChannel: (channelId: string, updates: Partial<Channel>) => {
    set((state) => ({
      channels: state.channels.map((ch) =>
        ch.id === channelId ? { ...ch, ...updates } : ch
      ),
      activeChannel:
        state.activeChannel?.id === channelId
          ? { ...state.activeChannel, ...updates }
          : state.activeChannel,
    }));
  },

  removeChannel: (channelId: string) => {
    set((state) => ({
      channels: state.channels.filter((ch) => ch.id !== channelId),
      activeChannel:
        state.activeChannel?.id === channelId ? null : state.activeChannel,
    }));
  },

  createChannel: async (name: string, description?: string, type: "public" | "private" = "public") => {
    set({ isLoading: true, error: null });
    try {
      const response = await channelApi.createChannel(name, description, type);
      const newChannel = response.channel;
      set((state) => ({
        channels: [...state.channels, newChannel],
        activeChannel: newChannel,
        isLoading: false,
      }));
      toast(`Channel "${name}" created successfully`, "success");
      return newChannel;
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to create channel";
      set({ error: message, isLoading: false });
      toast(message, "error");
      throw error;
    }
  },

  joinChannel: async (channelId: string) => {
    try {
      await channelApi.joinChannel(channelId);
      // Refresh channels list
      await get().fetchChannels();
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to join channel";
      set({ error: message });
      throw error;
    }
  },

  leaveChannel: async (channelId: string) => {
    try {
      await channelApi.leaveChannel(channelId);
      // Remove from list and clear active if needed
      get().removeChannel(channelId);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to leave channel";
      set({ error: message });
      throw error;
    }
  },

  clearError: () => {
    set({ error: null });
  },
}));

