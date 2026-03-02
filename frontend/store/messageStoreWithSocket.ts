// This file sets up socket listeners for the message store
// Import this in your app to enable real-time updates

import { useMessageStore } from "./messageStore";
import { onSocketEvent } from "@/lib/socket";
import { useEffect } from "react";

export function useMessageStoreWithSocket() {
  const { addMessage, deleteMessage: removeMessage } = useMessageStore();

  useEffect(() => {
    // Listen for new messages
    const handleMessageReceived = (message: any) => {
      addMessage(message.channelId, message);
    };

    // Listen for message deletion
    const handleMessageDeleted = (data: { id: string; channelId: string }) => {
      const { messages, deleteMessage } = useMessageStore.getState();
      const channelMessages = messages[data.channelId] || [];
      const message = channelMessages.find((m) => m.id === data.id);
      if (message) {
        deleteMessage(data.channelId, data.id);
      }
    };

    onSocketEvent("message:received", handleMessageReceived);
    onSocketEvent("message:deleted", handleMessageDeleted);

    return () => {
      // Cleanup handled by offSocketEvent in the hook
    };
  }, [addMessage]);

  return useMessageStore();
}

