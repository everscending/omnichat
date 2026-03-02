"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useDMStore } from "@/store/dmStore";
import { formatDistanceToNow } from "date-fns";
import { MessageSkeleton } from "@/components/ui/LoadingSkeleton";
import { StartDMModal } from "@/components/modals/StartDMModal";
import { Button } from "@/components/ui/Button";

export function DMList() {
  const router = useRouter();
  const { conversations, isLoading, fetchConversations } = useDMStore();
  const [isStartModalOpen, setIsStartModalOpen] = useState(false);
  const [activeConversation, setActiveConversation] = useState<string | null>(
    null
  );

  // Extract active conversation from URL on mount and when pathname changes
  useEffect(() => {
    const updateActiveConversation = () => {
      if (typeof window !== "undefined") {
        const pathname = window.location.pathname;
        if (pathname.startsWith("/message/")) {
          const userId = pathname.split("/message/")[1];
          setActiveConversation(userId);
        } else {
          setActiveConversation(null);
        }
      }
    };

    updateActiveConversation();
    // Listen for route changes
    const handleRouteChange = () => {
      updateActiveConversation();
    };
    window.addEventListener("popstate", handleRouteChange);
    return () => window.removeEventListener("popstate", handleRouteChange);
  }, []);

  // Fetch conversations on mount
  useEffect(() => {
    fetchConversations();
  }, [fetchConversations]);

  const handleConversationClick = (userId: string) => {
    router.push(`/message/${userId}`);
  };

  if (isLoading && conversations.length === 0) {
    return (
      <div className="p-2">
        <div className="px-2 py-1 text-xs font-semibold text-gray-400 uppercase mb-2">
          Direct Messages
        </div>
        <MessageSkeleton />
        <MessageSkeleton />
        <MessageSkeleton />
      </div>
    );
  }

  if (conversations.length === 0) {
    return (
      <div className="p-2">
        <div className="flex items-center justify-between px-2 py-1 mb-2">
          <div className="text-xs font-semibold text-gray-400 uppercase">
            Direct Messages
          </div>
          <button
            onClick={() => setIsStartModalOpen(true)}
            className="text-gray-400 hover:text-white text-lg font-bold"
            title="Start new conversation"
          >
            +
          </button>
        </div>
        <div className="p-4">
          <p className="text-gray-400 text-sm mb-2">No conversations yet</p>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setIsStartModalOpen(true)}
            className="w-full"
          >
            Start Conversation
          </Button>
        </div>
        <StartDMModal
          isOpen={isStartModalOpen}
          onClose={() => setIsStartModalOpen(false)}
        />
      </div>
    );
  }

  return (
    <div className="p-2">
      <div className="flex items-center justify-between px-2 py-1 mb-2">
        <div className="text-xs font-semibold text-gray-400 uppercase">
          Direct Messages
        </div>
        <button
          onClick={() => setIsStartModalOpen(true)}
          className="text-gray-400 hover:text-white text-lg font-bold"
          title="Start new conversation"
        >
          +
        </button>
      </div>
      <div className="space-y-1">
        {conversations.map((conversation) => (
          <button
            key={conversation.userId}
            onClick={() => handleConversationClick(conversation.userId)}
            className={`w-full text-left px-3 py-2 rounded-md text-sm transition-colors ${
              activeConversation === conversation.userId
                ? "bg-gray-700 text-white"
                : "text-gray-300 hover:bg-gray-700 hover:text-white"
            }`}
          >
            <div className="flex items-center space-x-2">
              <div className="flex-shrink-0">
                {conversation.avatar ? (
                  <img
                    src={conversation.avatar}
                    alt={conversation.username}
                    className="w-8 h-8 rounded-full"
                  />
                ) : (
                  <div className="w-8 h-8 rounded-full bg-gray-600 flex items-center justify-center text-white text-xs font-semibold">
                    {conversation.username.charAt(0).toUpperCase()}
                  </div>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <span className="truncate font-medium">
                    {conversation.username}
                  </span>
                  {conversation.unreadCount > 0 && (
                    <span className="ml-2 bg-blue-600 text-white text-xs px-2 py-0.5 rounded-full">
                      {conversation.unreadCount}
                    </span>
                  )}
                </div>
                <div className="text-xs text-gray-400 truncate">
                  {conversation.lastMessage}
                </div>
                <div className="text-xs text-gray-500">
                  {formatDistanceToNow(new Date(conversation.lastMessageAt), {
                    addSuffix: true,
                  })}
                </div>
              </div>
            </div>
          </button>
        ))}
      </div>
      <StartDMModal
        isOpen={isStartModalOpen}
        onClose={() => setIsStartModalOpen(false)}
      />
    </div>
  );
}
