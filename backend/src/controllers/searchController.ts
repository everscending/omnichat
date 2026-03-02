import { Response } from "express";
import { AuthRequest } from "../middleware/auth.js";
import { ChannelModel } from "../models/Channel.js";
import { MessageModel } from "../models/Message.js";
import { asyncHandler, createError } from "../middleware/errorHandler.js";
import db from "../config/database.js";

/**
 * Search messages
 */
export const searchMessages = asyncHandler(
  async (req: AuthRequest, res: Response): Promise<void> => {
    if (!req.userId) {
      throw createError("Not authenticated", 401);
    }

    const { q, channelId, limit = 20 } = req.query;

    if (!q || typeof q !== "string") {
      throw createError("Search query is required", 400);
    }

    const searchQuery = `%${q}%`;
    let query = `
      SELECT m.*, u.id as user_id, u.username, u.email, u.avatar
      FROM messages m
      INNER JOIN users u ON m.userId = u.id
      INNER JOIN channel_members cm ON m.channelId = cm.channelId
      WHERE cm.userId = ? AND m.content LIKE ?
    `;
    const params: any[] = [req.userId, searchQuery];

    if (channelId && typeof channelId === "string") {
      query += " AND m.channelId = ?";
      params.push(channelId);
    }

    query += " ORDER BY m.createdAt DESC LIMIT ?";
    params.push(parseInt(limit as string) || 20);

    const messages = db.prepare(query).all(...params) as Array<{
      id: string;
      channelId: string;
      userId: string;
      content: string;
      type: string;
      edited: number;
      createdAt: string;
      updatedAt: string;
      user_id: string;
      username: string;
      email: string;
      avatar: string | null;
    }>;

    const formattedMessages = messages.map((msg) => ({
      id: msg.id,
      channelId: msg.channelId,
      userId: msg.userId,
      content: msg.content,
      type: msg.type as "text" | "system",
      edited: msg.edited === 1,
      createdAt: new Date(msg.createdAt),
      updatedAt: new Date(msg.updatedAt),
      user: {
        id: msg.user_id,
        username: msg.username,
        email: msg.email,
        avatar: msg.avatar,
      },
    }));

    res.json({ messages: formattedMessages, query: q });
  }
);

/**
 * Search channels
 */
export const searchChannels = asyncHandler(
  async (req: AuthRequest, res: Response): Promise<void> => {
    if (!req.userId) {
      throw createError("Not authenticated", 401);
    }

    const { q, limit = 20 } = req.query;

    if (!q || typeof q !== "string") {
      throw createError("Search query is required", 400);
    }

    const searchQuery = `%${q}%`;
    const channels = db
      .prepare(
        `SELECT c.* FROM channels c
         INNER JOIN channel_members cm ON c.id = cm.channelId
         WHERE cm.userId = ? AND c.name LIKE ?
         ORDER BY c.name
         LIMIT ?`
      )
      .all(req.userId, searchQuery, parseInt(limit as string) || 20) as Array<{
      id: string;
      name: string;
      description: string | null;
      type: string;
      createdBy: string;
      createdAt: string;
      updatedAt: string;
    }>;

    const formattedChannels = channels.map((channel) => ({
      ...channel,
      type: channel.type as "public" | "private",
      createdAt: new Date(channel.createdAt),
      updatedAt: new Date(channel.updatedAt),
    }));

    res.json({ channels: formattedChannels, query: q });
  }
);

