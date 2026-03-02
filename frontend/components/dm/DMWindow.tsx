"use client";

import { useEffect, useRef } from "react";
import { useDMStore } from "@/store/dmStore";
import { useAuthStore } from "@/store/authStore";
import { MessageList } from "../chat/MessageList";
import { MessageComposer } from "../chat/MessageComposer";
import { TypingIndicator } from "../chat/TypingIndicator";

interface DMWindowProps {
  userId: string;
}

export function DMWindow({ userId }: DMWindowProps) {
  const { messages, fetchMessages, sendMessage, conversations } = useDMStore();
  const { user } = useAuthStore();
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const conversationMessages = messages[userId] || [];

  useEffect(() => {
    fetchMessages(userId);
  }, [userId, fetchMessages]);

  // Scroll to bottom when messages change
  useEffect(() => {
    if (conversationMessages.length > 0) {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [conversationMessages.length]);

  const handleSendMessage = async (content: string) => {
    try {
      await sendMessage(userId, content);
    } catch (error) {
      console.error("Failed to send DM:", error);
    }
  };

  if (!user) {
    return null;
  }

  // Get the other user's info from conversations or messages
  const conversation = conversations.find((c) => c.userId === userId);
  const otherUser =
    conversationMessages.length > 0 && conversationMessages[0].user
      ? conversationMessages[0].user
      : conversation
      ? { username: conversation.username, avatar: conversation.avatar }
      : null;

  return (
    <div className="flex-1 flex flex-col bg-white">
      <div className="border-b border-gray-200 px-6 py-4 bg-white">
        <div className="flex items-center space-x-3">
          {otherUser?.avatar ? (
            <img
              src={otherUser.avatar}
              alt={otherUser.username}
              className="w-10 h-10 rounded-full"
            />
          ) : (
            <div className="w-10 h-10 rounded-full bg-gray-600 flex items-center justify-center text-white font-semibold">
              {otherUser?.username?.charAt(0).toUpperCase() || "?"}
            </div>
          )}
          <h2 className="text-lg font-semibold text-gray-900">
            {otherUser?.username || "Loading..."}
          </h2>
        </div>
      </div>
      <div className="flex-1 overflow-y-auto">
        <MessageList channelId={userId} messages={conversationMessages} />
        <TypingIndicator
          recipientId={user.id}
          isDM={true}
          otherUserId={userId}
        />
        <div ref={messagesEndRef} />
      </div>
      <div className="border-t border-gray-200 p-4 bg-white">
        <MessageComposer
          channelId={userId}
          onSend={handleSendMessage}
          isDM={true}
          recipientId={userId}
        />
      </div>
    </div>
  );
}
