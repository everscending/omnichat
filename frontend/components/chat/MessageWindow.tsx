"use client";

import { useEffect, useRef } from "react";
import { MessageList } from "./MessageList";
import { MessageComposer } from "./MessageComposer";
import { ChannelHeader } from "./ChannelHeader";
import { TypingIndicator } from "./TypingIndicator";
import { useChannelStore } from "@/store/channelStore";
import { useMessageStore } from "@/store/messageStore";
import { getSocket } from "@/lib/socket";

export function MessageWindow() {
  const { activeChannel } = useChannelStore();
  const { fetchMessages, markAsRead, messages } = useMessageStore();
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const channelMessages = activeChannel ? messages[activeChannel.id] || [] : [];

  useEffect(() => {
    if (activeChannel) {
      fetchMessages(activeChannel.id);
      markAsRead(activeChannel.id);

      // Join channel room for socket events
      const socket = getSocket();
      if (socket) {
        const joinChannel = () => {
          console.log(`🔗 Joining channel room: ${activeChannel.id}`);
          socket.emit("channel:join", { channelId: activeChannel.id });
        };

        if (socket.connected) {
          joinChannel();
        } else {
          // Wait for connection before joining
          socket.once("connect", joinChannel);
          // Also try to join after a short delay in case connect already fired
          const timer = setTimeout(() => {
            if (socket.connected) {
              joinChannel();
            }
          }, 500);
          return () => clearTimeout(timer);
        }
      }
    }
  }, [activeChannel, fetchMessages, markAsRead]);

  // Scroll to bottom when messages change
  useEffect(() => {
    if (activeChannel && channelMessages.length > 0) {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [activeChannel?.id, channelMessages.length]);

  if (!activeChannel) {
    return (
      <div className="flex-1 flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <h2 className="text-2xl font-semibold text-gray-400 mb-2">
            Select a channel
          </h2>
          <p className="text-gray-500">
            Choose a channel from the sidebar to start messaging
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col bg-white">
      <ChannelHeader channel={activeChannel} />
      <div className="flex-1 overflow-y-auto">
        <MessageList channelId={activeChannel.id} />
        <TypingIndicator channelId={activeChannel.id} />
        <div ref={messagesEndRef} />
      </div>
      <MessageComposer channelId={activeChannel.id} />
    </div>
  );
}
