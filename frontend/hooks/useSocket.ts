"use client";

import { useEffect, useRef } from "react";
import { useAuthStore } from "@/store/authStore";
import {
  initSocket,
  getSocket,
  disconnectSocket,
  onSocketEvent,
  offSocketEvent,
} from "@/lib/socket";
import { SocketEvents } from "@/types/socket";

export function useSocket() {
  const { token, isAuthenticated } = useAuthStore();
  const socketInitialized = useRef(false);

  useEffect(() => {
    if (isAuthenticated && token && !socketInitialized.current) {
      const socket = initSocket(token);
      socketInitialized.current = true;

      socket.on("connect", () => {
        console.log("Socket connected");
      });

      socket.on("disconnect", () => {
        console.log("Socket disconnected");
      });

      socket.on("error", (error: unknown) => {
        console.error("Socket error:", error);
      });

      socket.on("authenticated", () => {
        console.log("Socket authenticated");
      });

      return () => {
        disconnectSocket();
        socketInitialized.current = false;
      };
    } else if (!isAuthenticated) {
      disconnectSocket();
      socketInitialized.current = false;
    }
  }, [isAuthenticated, token]);

  return {
    socket: getSocket(),
    isConnected: getSocket()?.connected || false,
  };
}

/**
 * Hook to listen to socket events
 */
export function useSocketEvent<K extends keyof SocketEvents>(
  event: K,
  callback: (data: SocketEvents[K]) => void,
  deps: React.DependencyList = []
) {
  useEffect(() => {
    const socket = getSocket();
    if (!socket) {
      // Socket not ready yet, wait a bit
      const timer = setTimeout(() => {
        onSocketEvent(event, callback);
      }, 100);
      return () => {
        clearTimeout(timer);
        offSocketEvent(event, callback);
      };
    }

    onSocketEvent(event, callback);

    return () => {
      offSocketEvent(event, callback);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [event, ...deps]);
}
