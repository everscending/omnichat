"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import { useAuthStore } from "@/store/authStore";
import { useSocket } from "@/hooks/useSocket";
import { useSocketEvent } from "@/hooks/useSocket";
import { Sidebar } from "@/components/layout/Sidebar";
import { Header } from "@/components/layout/Header";
import { DMWindow } from "@/components/dm/DMWindow";
import { CreateChannelModal } from "@/components/modals/CreateChannelModal";
import { useDMStore } from "@/store/dmStore";
import { useMessageStore } from "@/store/messageStore";
import { getSocket } from "@/lib/socket";
import { Message } from "@/types/message";

export default function MessagePage() {
  const router = useRouter();
  const params = useParams();
  const userId = params.userId as string;
  const { isAuthenticated, isLoading, checkAuth, user } = useAuthStore();
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const {
    activeConversation,
    setActiveConversation,
    fetchConversations,
    addMessage: addDMMessage,
  } = useDMStore();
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

  // Fetch conversations on mount
  useEffect(() => {
    if (isAuthenticated) {
      fetchConversations();
    }
  }, [isAuthenticated, fetchConversations]);

  // Set active conversation based on URL userId
  useEffect(() => {
    if (userId && isAuthenticated && user) {
      // Don't allow messaging yourself
      if (userId === user.id) {
        router.push("/dashboard");
        return;
      }

      if (activeConversation !== userId) {
        setActiveConversation(userId);
      }
    }
  }, [
    userId,
    isAuthenticated,
    user,
    activeConversation,
    setActiveConversation,
    router,
  ]);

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

      const handleDM = (message: Message) => {
        if (message && message.recipientId) {
          // Determine which user ID to use as the key
          if (user) {
            const otherUserId =
              message.userId === user.id ? message.recipientId : message.userId;
            addDMMessage(otherUserId, message);
          }
        }
      };

      // Set up listeners
      socket.on("message:received", handleMessage);
      socket.on("dm:received", handleDM);

      // Also set up when socket connects (for reconnections)
      const onConnect = () => {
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
  }, [addMessage, addDMMessage, user]);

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

  if (!userId || (user && userId === user.id)) {
    return null;
  }

  return (
    <div className="flex h-screen bg-gray-100">
      <Sidebar onCreateChannel={() => setIsCreateModalOpen(true)} />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header />
        <DMWindow userId={userId} />
      </div>
      <CreateChannelModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
      />
    </div>
  );
}
