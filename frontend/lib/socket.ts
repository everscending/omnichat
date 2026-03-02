import { io, Socket } from "socket.io-client";
import { SocketEvents } from "@/types/socket";

const SOCKET_URL =
  process.env.NEXT_PUBLIC_SOCKET_URL || "http://localhost:3001";

let socket: Socket | null = null;

/**
 * Initialize Socket.IO connection
 */
export function initSocket(token: string): Socket {
  if (socket?.connected) {
    return socket;
  }

  socket = io(SOCKET_URL, {
    auth: {
      token,
    },
    transports: ["websocket", "polling"],
  });

  return socket;
}

/**
 * Get current socket instance
 */
export function getSocket(): Socket | null {
  return socket;
}

/**
 * Disconnect socket
 */
export function disconnectSocket(): void {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
}

/**
 * Socket event emitter with type safety
 */
export function emitSocketEvent<K extends keyof SocketEvents>(
  event: K,
  data: SocketEvents[K]
): void {
  if (socket?.connected) {
    socket.emit(event, data);
  }
}

/**
 * Socket event listener with type safety
 */
export function onSocketEvent<K extends keyof SocketEvents>(
  event: K,
  callback: (data: SocketEvents[K]) => void
): void {
  if (socket) {
    // Remove any existing listener for this event to avoid duplicates
    socket.off(event);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    socket.on(event, callback as any);
  } else {
    // Socket not initialized yet, wait for it
    const checkSocket = setInterval(() => {
      if (socket) {
        clearInterval(checkSocket);
        socket.off(event);
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        socket.on(event, callback as any);
      }
    }, 100);

    // Cleanup after 5 seconds if socket never initializes
    setTimeout(() => clearInterval(checkSocket), 5000);
  }
}

/**
 * Remove socket event listener
 */
export function offSocketEvent<K extends keyof SocketEvents>(
  event: K,
  callback?: (data: SocketEvents[K]) => void
): void {
  if (socket) {
    if (callback) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      socket.off(event, callback as any);
    } else {
      socket.off(event);
    }
  }
}
