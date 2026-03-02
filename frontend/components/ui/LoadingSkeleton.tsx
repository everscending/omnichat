"use client";

export function MessageSkeleton() {
  return (
    <div className="flex items-start space-x-3 px-6 py-4 animate-pulse">
      <div className="w-8 h-8 rounded-full bg-gray-300"></div>
      <div className="flex-1 space-y-2">
        <div className="h-4 bg-gray-300 rounded w-1/4"></div>
        <div className="h-4 bg-gray-300 rounded w-3/4"></div>
        <div className="h-4 bg-gray-300 rounded w-1/2"></div>
      </div>
    </div>
  );
}

export function ChannelSkeleton() {
  return (
    <div className="p-2 animate-pulse">
      <div className="h-4 bg-gray-300 rounded w-1/2 mb-2"></div>
      <div className="space-y-1">
        <div className="h-8 bg-gray-300 rounded"></div>
        <div className="h-8 bg-gray-300 rounded"></div>
        <div className="h-8 bg-gray-300 rounded"></div>
      </div>
    </div>
  );
}

