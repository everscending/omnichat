"use client";

import { useRouter } from "next/navigation";
import { useChannelStore } from "@/store/channelStore";
import { Channel } from "@/types/channel";
import { ChannelSkeleton } from "@/components/ui/LoadingSkeleton";
import { channelNameToSlug } from "@/lib/slug";

export function ChannelList() {
  const router = useRouter();
  const { channels, activeChannel, isLoading } = useChannelStore();

  const handleChannelClick = (channel: Channel) => {
    const slug = channelNameToSlug(channel.name);
    router.push(`/channel/${slug}`);
  };

  if (isLoading) {
    return <ChannelSkeleton />;
  }

  if (channels.length === 0) {
    return (
      <div className="p-4">
        <p className="text-gray-400 text-sm">No channels yet. Create one to get started!</p>
      </div>
    );
  }

  return (
    <div className="p-2">
      <div className="px-2 py-1 text-xs font-semibold text-gray-400 uppercase">
        Channels
      </div>
      <div className="mt-1 space-y-1">
        {channels.map((channel) => (
          <button
            key={channel.id}
            onClick={() => handleChannelClick(channel)}
            className={`w-full text-left px-3 py-2 rounded-md text-sm transition-colors ${
              activeChannel?.id === channel.id
                ? "bg-gray-700 text-white"
                : "text-gray-300 hover:bg-gray-700 hover:text-white"
            }`}
          >
            <div className="flex items-center space-x-2">
              <span className="text-gray-400">#</span>
              <span className="truncate">{channel.name}</span>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}

