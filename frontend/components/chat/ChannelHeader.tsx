"use client";

import { Channel } from "@/types/channel";

interface ChannelHeaderProps {
  channel: Channel;
}

export function ChannelHeader({ channel }: ChannelHeaderProps) {
  return (
    <div className="px-6 py-4 border-b border-gray-200 bg-white">
      <div className="flex items-center space-x-3">
        <span className="text-2xl font-bold text-gray-700">#</span>
        <div>
          <h2 className="text-lg font-semibold text-gray-900">{channel.name}</h2>
          {channel.description && (
            <p className="text-sm text-gray-500">{channel.description}</p>
          )}
        </div>
        <span className="ml-auto text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded">
          {channel.type === "public" ? "Public" : "Private"}
        </span>
      </div>
    </div>
  );
}

