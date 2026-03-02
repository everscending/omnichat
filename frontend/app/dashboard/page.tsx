"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/authStore";
import { useSocket } from "@/hooks/useSocket";
import { useSocketEvent } from "@/hooks/useSocket";
import { Sidebar } from "@/components/layout/Sidebar";
import { Header } from "@/components/layout/Header";
import { MessageWindow } from "@/components/chat/MessageWindow";
import { CreateChannelModal } from "@/components/modals/CreateChannelModal";
import { useChannelStore } from "@/store/channelStore";
import { useMessageStore } from "@/store/messageStore";
import { useDMStore } from "@/store/dmStore";
import { getSocket } from "@/lib/socket";
import { Message } from "@/types/message";
import { channelNameToSlug } from "@/lib/slug";

export default function DashboardPage() {
  const router = useRouter();
  const { isAuthenticated, isLoading, checkAuth } = useAuthStore();
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const { channels, addChannel, removeChannel } = useChannelStore();
  const { addMessage } = useMessageStore();
  const { addMessage: addDMMessage } = useDMStore();

  // Redirect to first channel if available
  useEffect(() => {
    if (isAuthenticated && !isLoading && channels.length > 0) {
      const firstChannel = channels[0];
      const slug = channelNameToSlug(firstChannel.name);
      router.push(`/channel/${slug}`);
    }
  }, [isAuthenticated, isLoading, channels, router]);

  // Initialize socket
  useSocket();

  useEffect(() => {
    // Wait a bit for persist to hydrate, then check auth
    const timer = setTimeout(() => {
      checkAuth();
    }, 100);
    return () => clearTimeout(timer);
  }, [checkAuth]);

  // Listen for real-time channel events
  useSocketEvent(
    "channel:created",
    (channel) => {
      addChannel(channel);
    },
    []
  );

  useSocketEvent(
    "channel:deleted",
    (data) => {
      removeChannel(data.channelId);
    },
    []
  );

  // Listen for real-time messages
  useEffect(() => {
    const setupListener = () => {
      const socket = getSocket();
      if (!socket) {
        // Retry after a short delay
        setTimeout(setupListener, 200);
        return;
      }

      const handleMessage = (message: Message) => {
        console.log("📨 Received message via socket:", message);
        if (message && message.channelId) {
          addMessage(message.channelId, message);
        }
      };

      const handleDM = (message: Message) => {
        if (message && message.recipientId) {
          const { user: currentUser } = useAuthStore.getState();
          if (currentUser) {
            const otherUserId = message.userId === currentUser.id ? message.recipientId : message.userId;
            addDMMessage(otherUserId, message);
          }
        }
      };

      // Set up listeners
      socket.on("message:received", handleMessage);
      socket.on("dm:received", handleDM);

      // Also set up when socket connects (for reconnections)
      const onConnect = () => {
        console.log("🔌 Socket connected");
        socket.on("message:received", handleMessage);
        socket.on("dm:received", handleDM);
      };
      socket.on("connect", onConnect);

      return () => {
        socket.off("message:received", handleMessage);
        socket.off("dm:received", handleDM);
        socket.off("connect", onConnect);
      };
    };

    return setupListener();
  }, [addMessage, addDMMessage]);

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.push("/login");
    }
  }, [isAuthenticated, isLoading, router]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  return (
    <div className="flex h-screen bg-gray-100">
      <Sidebar onCreateChannel={() => setIsCreateModalOpen(true)} />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header />
        <MessageWindow />
      </div>
      <CreateChannelModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
      />
    </div>
  );
}
