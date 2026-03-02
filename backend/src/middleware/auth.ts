import { Request, Response, NextFunction } from "express";
import { verifyToken, extractTokenFromHeader } from "../utils/jwt.js";
import db from "../config/database.js";

export interface AuthRequest extends Request {
  userId?: string;
  user?: {
    id: string;
    username: string;
    email: string;
  };
}

/**
 * Authentication middleware
 * Verifies JWT token and attaches user to request
 */
export async function authenticate(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const authHeader = req.headers.authorization;
    const token = extractTokenFromHeader(authHeader);

    if (!token) {
      res.status(401).json({ error: "Authentication required" });
      return;
    }

    // Verify token
    const payload = verifyToken(token);

    // Get user from database to ensure they still exist
    const user = db
      .prepare("SELECT id, username, email, avatar, status FROM users WHERE id = ?")
      .get(payload.userId) as
      | {
          id: string;
          username: string;
          email: string;
          avatar: string | null;
          status: string;
        }
      | undefined;

    if (!user) {
      res.status(401).json({ error: "User not found" });
      return;
    }

    // Attach user info to request
    req.userId = user.id;
    req.user = {
      id: user.id,
      username: user.username,
      email: user.email,
    };

    next();
  } catch (error) {
    if (error instanceof Error) {
      if (error.message === "Token expired") {
        res.status(401).json({ error: "Token expired" });
        return;
      }
      if (error.message === "Invalid token") {
        res.status(401).json({ error: "Invalid token" });
        return;
      }
    }
    res.status(401).json({ error: "Authentication failed" });
  }
}

/**
 * Optional authentication middleware
 * Attaches user if token is present, but doesn't require it
 */
export async function optionalAuth(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const authHeader = req.headers.authorization;
    const token = extractTokenFromHeader(authHeader);

    if (token) {
      const payload = verifyToken(token);
      const user = db
        .prepare("SELECT id, username, email FROM users WHERE id = ?")
        .get(payload.userId) as
        | { id: string; username: string; email: string }
        | undefined;

      if (user) {
        req.userId = user.id;
        req.user = {
          id: user.id,
          username: user.username,
          email: user.email,
        };
      }
    }

    next();
  } catch (error) {
    // Silently fail for optional auth
    next();
  }
}

