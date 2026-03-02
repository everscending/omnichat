import { Socket } from "socket.io";
import { verifyToken, extractTokenFromHeader } from "../utils/jwt.js";
import db from "../config/database.js";
import { ExtendedError } from "socket.io/dist/namespace";

export interface AuthenticatedSocket extends Socket {
  userId?: string;
  username?: string;
}

/**
 * Socket.IO authentication middleware
 */
export async function authenticateSocket(
  socket: AuthenticatedSocket,
  next: (err?: ExtendedError) => void
): Promise<void> {
  try {
    const token = socket.handshake.auth.token || socket.handshake.headers.authorization;

    if (!token) {
      return next(new Error("Authentication token required"));
    }

    // Extract token if it's in Bearer format
    const actualToken = token.startsWith("Bearer ") ? token.substring(7) : token;

    // Verify token
    const payload = verifyToken(actualToken);

    // Get user from database
    const user = db
      .prepare("SELECT id, username, email FROM users WHERE id = ?")
      .get(payload.userId) as
      | { id: string; username: string; email: string }
      | undefined;

    if (!user) {
      return next(new Error("User not found"));
    }

    // Attach user info to socket
    socket.userId = user.id;
    socket.username = user.username;

    next();
  } catch (error) {
    if (error instanceof Error) {
      return next(new Error(error.message));
    }
    next(new Error("Authentication failed"));
  }
}

