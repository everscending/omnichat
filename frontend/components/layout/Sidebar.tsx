"use client";

import { useEffect } from "react";
import { useChannelStore } from "@/store/channelStore";
import { useAuthStore } from "@/store/authStore";
import { ChannelList } from "./ChannelList";
import { DMList } from "@/components/dm/DMList";
import { Button } from "@/components/ui/Button";

interface SidebarProps {
  onCreateChannel: () => void;
}

export function Sidebar({ onCreateChannel }: SidebarProps) {
  const { user } = useAuthStore();
  const { fetchChannels } = useChannelStore();

  useEffect(() => {
    fetchChannels();
  }, [fetchChannels]);

  return (
    <div className="w-64 bg-gray-800 text-white flex flex-col h-screen">
      {/* Header */}
      <div className="p-4 border-b border-gray-700">
        <h1 className="text-xl font-bold">OmniChat</h1>
        {user && (
          <p className="text-sm text-gray-400 mt-1">@{user.username}</p>
        )}
      </div>

      {/* Create Channel Button */}
      <div className="p-4 border-b border-gray-700">
        <Button
          variant="primary"
          size="sm"
          onClick={onCreateChannel}
          className="w-full"
        >
          + New Channel
        </Button>
      </div>

      {/* Channel List */}
      <div className="flex-1 overflow-y-auto">
        <ChannelList />
      <div className="mt-4">
        <DMList />
      </div>
      </div>

      {/* User Info Footer */}
      {user && (
        <div className="p-4 border-t border-gray-700">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center">
              {user.username.charAt(0).toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">{user.username}</p>
              <p className="text-xs text-gray-400 truncate">{user.email}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

