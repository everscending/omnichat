"use client";

import { useState, useEffect, FormEvent } from "react";
import { searchApi } from "@/lib/api";
import { Channel } from "@/types/channel";
import { Message } from "@/types/message";
import { format } from "date-fns";
import { useChannelStore } from "@/store/channelStore";

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type SearchResult = {
  type: "channel" | "message";
  channel?: Channel;
  message?: Message;
};

export function SearchModal({ isOpen, onClose }: SearchModalProps) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<"all" | "channels" | "messages">(
    "all"
  );
  const { setActiveChannel } = useChannelStore();

  useEffect(() => {
    if (!isOpen) {
      setQuery("");
      setResults([]);
      setActiveTab("all");
    }
  }, [isOpen]);

  const handleSearch = async (e: FormEvent) => {
    e.preventDefault();
    if (!query.trim()) {
      setResults([]);
      return;
    }

    setIsLoading(true);
    try {
      const [channelsResult, messagesResult] = await Promise.all([
        searchApi.searchChannels(query.trim()),
        searchApi.searchMessages(query.trim()),
      ]);

      const allResults: SearchResult[] = [
        ...channelsResult.channels.map((ch) => ({
          type: "channel" as const,
          channel: ch,
        })),
        ...messagesResult.messages.map((msg) => ({
          type: "message" as const,
          message: msg,
        })),
      ];

      setResults(allResults);
    } catch (error) {
      console.error("Search failed:", error);
      setResults([]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleChannelClick = (channel: Channel) => {
    setActiveChannel(channel);
    onClose();
  };

  const filteredResults =
    activeTab === "all"
      ? results
      : activeTab === "channels"
      ? results.filter((r) => r.type === "channel")
      : results.filter((r) => r.type === "message");

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full mx-4 max-h-[80vh] flex flex-col">
        <div className="p-6 border-b">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-2xl font-bold text-gray-900">Search</h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 text-2xl"
            >
              ×
            </button>
          </div>
          <form onSubmit={handleSearch} className="flex space-x-2">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search channels and messages..."
              className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 placeholder:text-gray-400"
              autoFocus
            />
            <button
              type="submit"
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              disabled={isLoading}
            >
              {isLoading ? "Searching..." : "Search"}
            </button>
          </form>
          {results.length > 0 && (
            <div className="flex space-x-2 mt-4">
              <button
                onClick={() => setActiveTab("all")}
                className={`px-3 py-1 rounded ${
                  activeTab === "all"
                    ? "bg-blue-600 text-white"
                    : "bg-gray-200 text-gray-700 hover:bg-gray-300"
                }`}
              >
                All ({results.length})
              </button>
              <button
                onClick={() => setActiveTab("channels")}
                className={`px-3 py-1 rounded ${
                  activeTab === "channels"
                    ? "bg-blue-600 text-white"
                    : "bg-gray-200 text-gray-700 hover:bg-gray-300"
                }`}
              >
                Channels ({results.filter((r) => r.type === "channel").length})
              </button>
              <button
                onClick={() => setActiveTab("messages")}
                className={`px-3 py-1 rounded ${
                  activeTab === "messages"
                    ? "bg-blue-600 text-white"
                    : "bg-gray-200 text-gray-700 hover:bg-gray-300"
                }`}
              >
                Messages ({results.filter((r) => r.type === "message").length})
              </button>
            </div>
          )}
        </div>
        <div className="flex-1 overflow-y-auto p-6">
          {isLoading ? (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
              <p className="mt-2 text-gray-500">Searching...</p>
            </div>
          ) : query.trim() && filteredResults.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              No results found for &quot;{query}&quot;
            </div>
          ) : !query.trim() ? (
            <div className="text-center py-8 text-gray-500">
              Enter a search query to find channels and messages
            </div>
          ) : (
            <div className="space-y-4">
              {filteredResults.map((result, index) => (
                <div key={index}>
                  {result.type === "channel" && result.channel && (
                    <button
                      onClick={() => handleChannelClick(result.channel!)}
                      className="w-full text-left p-4 border border-gray-200 rounded-lg hover:bg-gray-50 hover:border-blue-300 transition-colors"
                    >
                      <div className="flex items-center space-x-3">
                        <span className="text-2xl font-bold text-gray-400">
                          #
                        </span>
                        <div className="flex-1">
                          <h3 className="font-semibold text-gray-900">
                            {result.channel.name}
                          </h3>
                          {result.channel.description && (
                            <p className="text-sm text-gray-500 mt-1">
                              {result.channel.description}
                            </p>
                          )}
                          <span className="text-xs text-gray-400 mt-1 inline-block">
                            {result.channel.type === "public"
                              ? "Public"
                              : "Private"}{" "}
                            channel
                          </span>
                        </div>
                      </div>
                    </button>
                  )}
                  {result.type === "message" && result.message && (
                    <div className="p-4 border border-gray-200 rounded-lg">
                      <div className="flex items-start space-x-3">
                        <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-white text-sm font-medium">
                          {result.message.user?.username
                            ?.charAt(0)
                            .toUpperCase() || "?"}
                        </div>
                        <div className="flex-1">
                          <div className="flex items-baseline space-x-2">
                            <span className="text-sm font-semibold text-gray-900">
                              {result.message.user?.username || "Unknown"}
                            </span>
                            <span className="text-xs text-gray-500">
                              {format(
                                new Date(result.message.createdAt),
                                "MMM d, h:mm a"
                              )}
                            </span>
                          </div>
                          <p className="text-sm text-gray-700 mt-1 line-clamp-2">
                            {result.message.content}
                          </p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
