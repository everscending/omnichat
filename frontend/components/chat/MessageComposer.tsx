"use client";

import { useState, FormEvent, KeyboardEvent, useEffect, useRef } from "react";
import { useMessageStore } from "@/store/messageStore";
import { Button } from "@/components/ui/Button";
import { emitSocketEvent } from "@/lib/socket";

interface MessageComposerProps {
  channelId: string;
  onSend?: (content: string) => Promise<void>;
  isDM?: boolean; // If true, emit DM typing events instead of channel typing events
  recipientId?: string; // Required if isDM is true
}

export function MessageComposer({
  channelId,
  onSend,
  isDM,
  recipientId,
}: MessageComposerProps) {
  const [content, setContent] = useState("");
  const [isSending, setIsSending] = useState(false);
  const { sendMessage } = useMessageStore();
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const lastTypingEmitRef = useRef<number>(0);

  // Emit typing start/stop events
  useEffect(() => {
    if (content.trim().length > 0) {
      // Clear existing timeout
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }

      // Emit typing start (throttle to once per second)
      const now = Date.now();
      if (now - lastTypingEmitRef.current > 1000) {
        if (isDM && recipientId) {
          console.log("📤 Emitting dm:typing:start", { recipientId });
          emitSocketEvent("dm:typing:start", { recipientId });
        } else {
          emitSocketEvent("typing:start", { channelId });
        }
        lastTypingEmitRef.current = now;
      }

      // Set timeout to stop typing after 3 seconds of inactivity
      typingTimeoutRef.current = setTimeout(() => {
        if (isDM && recipientId) {
          emitSocketEvent("dm:typing:stop", { recipientId });
        } else {
          emitSocketEvent("typing:stop", { channelId });
        }
      }, 3000);
    } else {
      // Stop typing if content is empty
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
      if (isDM && recipientId) {
        emitSocketEvent("dm:typing:stop", { recipientId });
      } else {
        emitSocketEvent("typing:stop", { channelId });
      }
    }

    return () => {
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
    };
  }, [content, channelId, isDM, recipientId]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!content.trim() || isSending) return;

    // Stop typing indicator
    if (isDM && recipientId) {
      emitSocketEvent("dm:typing:stop", { recipientId });
    } else {
      emitSocketEvent("typing:stop", { channelId });
    }
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    setIsSending(true);
    try {
      if (onSend) {
        await onSend(content.trim());
        setContent("");
      } else {
        await sendMessage(channelId, content.trim());
        setContent("");
      }
    } catch (error) {
      console.error("Failed to send message:", error);
    } finally {
      setIsSending(false);
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  return (
    <div className="border-t border-gray-200 p-4 bg-white">
      <form onSubmit={handleSubmit} className="flex items-end space-x-3">
        <div className="flex-1">
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Type a message... (Press Enter to send, Shift+Enter for new line)"
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none text-gray-900 placeholder:text-gray-400"
            rows={3}
            disabled={isSending}
          />
        </div>
        <Button
          type="submit"
          variant="primary"
          isLoading={isSending}
          disabled={!content.trim() || isSending}
        >
          Send
        </Button>
      </form>
    </div>
  );
}
