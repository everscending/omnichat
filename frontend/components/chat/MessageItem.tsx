"use client";

import { Message } from "@/types/message";
import { format, formatDistanceToNow } from "date-fns";
import { Markdown } from "@/lib/markdown";

interface MessageItemProps {
  message: Message;
}

export function MessageItem({ message }: MessageItemProps) {
  const user = message.user;
  const isSystem = message.type === "system";

  if (isSystem) {
    return (
      <div className="flex items-center justify-center my-2">
        <div className="px-3 py-1 bg-gray-100 rounded-full">
          <span className="text-xs text-gray-600 italic">{message.content}</span>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-start space-x-3 hover:bg-gray-50 px-3 py-2 rounded-lg group">
      <div className="flex-shrink-0">
        <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-white text-sm font-medium">
          {user?.username?.charAt(0).toUpperCase() || "?"}
        </div>
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-baseline space-x-2">
          <span className="text-sm font-semibold text-gray-900">
            {user?.username || "Unknown"}
          </span>
          <span className="text-xs text-gray-500" title={format(new Date(message.createdAt), "PPpp")}>
            {formatDistanceToNow(new Date(message.createdAt), { addSuffix: true })}
          </span>
          {message.edited && (
            <span className="text-xs text-gray-400 italic">(edited)</span>
          )}
        </div>
        <div className="mt-1 text-sm text-gray-700">
          <Markdown content={message.content} />
        </div>
      </div>
    </div>
  );
}

