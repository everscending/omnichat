"use client";

import { useState, useEffect } from "react";
import { useSocketEvent } from "@/hooks/useSocket";

interface TypingIndicatorProps {
  channelId?: string;
  recipientId?: string; // For DMs: current user's ID (the recipient)
  otherUserId?: string; // For DMs: the other user's ID (the one we're talking to)
  isDM?: boolean;
}

interface TypingUser {
  userId: string;
  username: string;
}

export function TypingIndicator({
  channelId,
  recipientId,
  otherUserId,
  isDM,
}: TypingIndicatorProps) {
  const [typingUsers, setTypingUsers] = useState<Map<string, TypingUser>>(
    new Map()
  );

  // Listen for channel typing indicators
  useSocketEvent(
    "typing:indicator",
    (data) => {
      if (isDM || !channelId || data.channelId !== channelId) return;

      setTypingUsers((prev) => {
        const updated = new Map(prev);
        if (data.isTyping) {
          updated.set(data.userId, {
            userId: data.userId,
            username: data.username,
          });
        } else {
          updated.delete(data.userId);
        }
        return updated;
      });
    },
    [channelId, isDM]
  );

  // Listen for DM typing indicators
  useSocketEvent(
    "dm:typing:indicator",
    (data) => {
      // For DMs: data.recipientId is the current user (the recipient)
      // data.userId is the person typing (the sender)
      // We should only show typing if:
      // 1. It's a DM
      // 2. The recipient is the current user (data.recipientId === recipientId)
      // 3. The sender is the other user we're talking to (data.userId === otherUserId)
      if (!isDM || !recipientId || !otherUserId) {
        return;
      }

      // Check if this typing event is for the current user and from the other user
      if (data.recipientId !== recipientId) {
        return;
      }
      if (data.userId !== otherUserId) {
        return;
      }

      console.log("📝 DM Typing indicator received:", {
        recipientId: data.recipientId,
        userId: data.userId,
        isTyping: data.isTyping,
        expectedRecipient: recipientId,
        expectedOtherUser: otherUserId,
      });

      setTypingUsers((prev) => {
        const updated = new Map(prev);
        if (data.isTyping) {
          updated.set(data.userId, {
            userId: data.userId,
            username: data.username,
          });
        } else {
          updated.delete(data.userId);
        }
        return updated;
      });
    },
    [recipientId, otherUserId, isDM]
  );

  // Auto-remove typing users after 3 seconds
  useEffect(() => {
    if (typingUsers.size === 0) return;

    const timer = setTimeout(() => {
      setTypingUsers(new Map());
    }, 3000);

    return () => clearTimeout(timer);
  }, [typingUsers]);

  if (typingUsers.size === 0) {
    return null;
  }

  const users = Array.from(typingUsers.values());
  const usernames = users.map((u) => u.username);

  let message = "";
  if (usernames.length === 1) {
    message = `${usernames[0]} is typing...`;
  } else if (usernames.length === 2) {
    message = `${usernames[0]} and ${usernames[1]} are typing...`;
  } else {
    message = `${usernames[0]} and ${
      usernames.length - 1
    } others are typing...`;
  }

  return (
    <div className="px-6 py-2 text-sm text-gray-500 italic">{message}</div>
  );
}
