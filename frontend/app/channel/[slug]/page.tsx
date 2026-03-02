"use client";

import { useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import { useAuthStore } from "@/store/authStore";
import { useChannelStore } from "@/store/channelStore";
import { useSocket } from "@/hooks/useSocket";
import { useSocketEvent } from "@/hooks/useSocket";
import { Sidebar } from "@/components/layout/Sidebar";
import { Header } from "@/components/layout/Header";
import { MessageWindow } from "@/components/chat/MessageWindow";
import { CreateChannelModal } from "@/components/modals/CreateChannelModal";
import { useMessageStore } from "@/store/messageStore";
import { getSocket } from "@/lib/socket";
import { Message } from "@/types/message";
import { findChannelBySlug } from "@/lib/slug";
import { useState } from "react";

export default function ChannelPage() {
  const router = useRouter();
  const params = useParams();
  const slug = params.slug as string;
  const { isAuthenticated, isLoading, checkAuth } = useAuthStore();
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const {
    channels,
    activeChannel,
    setActiveChannel,
    fetchChannels,
    addChannel,
    removeChannel,
  } = useChannelStore();
  const { addMessage } = useMessageStore();

  // Initialize socket
  useSocket();

  useEffect(() => {
    // Wait a bit for persist to hydrate, then check auth
    const timer = setTimeout(() => {
      checkAuth();
    }, 100);
    return () => clearTimeout(timer);
  }, [checkAuth]);

  // Fetch channels on mount
  useEffect(() => {
    if (isAuthenticated) {
      fetchChannels();
    }
  }, [isAuthenticated, fetchChannels]);

  // Set active channel based on URL slug
  useEffect(() => {
    if (slug && channels.length > 0) {
      const channel = findChannelBySlug(channels, slug);
      if (channel) {
        // Find full channel object
        const fullChannel = channels.find((ch) => ch.id === channel.id);
        if (fullChannel && fullChannel.id !== activeChannel?.id) {
          setActiveChannel(fullChannel);
        }
      } else {
        // Channel not found, redirect to dashboard
        router.push("/dashboard");
      }
    }
  }, [slug, channels, activeChannel, setActiveChannel, router]);

  // Listen for real-time channel events
  useSocketEvent(
    "channel:created",
    (channel) => {
      addChannel(channel);
      // If this is the channel we're viewing, navigate to it
      const channelSlug = channel.name.toLowerCase().replace(/\s+/g, "-");
      if (slug === channelSlug) {
        setActiveChannel(channel);
      }
    },
    [slug]
  );

  useSocketEvent(
    "channel:deleted",
    (data) => {
      removeChannel(data.channelId);
      // If deleted channel was active, redirect to dashboard
      if (activeChannel?.id === data.channelId) {
        router.push("/dashboard");
      }
    },
    [activeChannel, router]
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
        if (message && message.channelId) {
          addMessage(message.channelId, message);
        }
      };

      // Set up listener
      socket.on("message:received", handleMessage);

      // Also set up when socket connects (for reconnections)
      const onConnect = () => {
        socket.on("message:received", handleMessage);
      };
      socket.on("connect", onConnect);

      return () => {
        socket.off("message:received", handleMessage);
        socket.off("connect", onConnect);
      };
    };

    return setupListener();
  }, [addMessage]);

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
