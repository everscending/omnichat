"use client";

import { useEffect, useRef } from "react";
import { useMessageStore } from "@/store/messageStore";
import { MessageItem } from "./MessageItem";
import { MessageSkeleton } from "@/components/ui/LoadingSkeleton";
import { format } from "date-fns";

interface MessageListProps {
  channelId: string;
  messages?: Message[];
}

export function MessageList({ channelId, messages: propMessages }: MessageListProps) {
  const { messages: storeMessages, isLoading, fetchMessages } = useMessageStore();
  // Use prop messages if provided (for DMs), otherwise use store messages (for channels)
  const channelMessages = propMessages || storeMessages[channelId] || [];
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Only fetch if messages not provided (i.e., it's a channel, not a DM)
    if (channelId && !propMessages && channelMessages.length === 0) {
      fetchMessages(channelId);
    }
  }, [channelId, channelMessages.length, fetchMessages, propMessages]);

  if (isLoading && channelMessages.length === 0) {
    return (
      <div className="px-6 py-4">
        {[...Array(5)].map((_, i) => (
          <MessageSkeleton key={i} />
        ))}
      </div>
    );
  }

  if (channelMessages.length === 0) {
    return (
      <div className="flex items-center justify-center h-full">
        <p className="text-gray-500">No messages yet. Start the conversation!</p>
      </div>
    );
  }

  // Group messages by date
  const groupedMessages: Record<string, typeof channelMessages> = {};
  channelMessages.forEach((message) => {
    const dateKey = format(new Date(message.createdAt), "yyyy-MM-dd");
    if (!groupedMessages[dateKey]) {
      groupedMessages[dateKey] = [];
    }
    groupedMessages[dateKey].push(message);
  });

  return (
    <div ref={listRef} className="px-6 py-4 space-y-4">
      {Object.entries(groupedMessages).map(([dateKey, dateMessages]) => (
        <div key={dateKey}>
          <div className="flex items-center justify-center my-4">
            <div className="px-3 py-1 bg-gray-100 rounded-full">
              <span className="text-xs text-gray-600 font-medium">
                {format(new Date(dateKey), "MMMM d, yyyy")}
              </span>
            </div>
          </div>
          <div className="space-y-1">
            {dateMessages.map((message) => (
              <MessageItem key={message.id} message={message} />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

