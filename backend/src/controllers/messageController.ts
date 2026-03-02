import { Response } from "express";
import { AuthRequest } from "../middleware/auth.js";
import { MessageModel } from "../models/Message.js";
import { ChannelModel } from "../models/Channel.js";
import { asyncHandler, createError } from "../middleware/errorHandler.js";

/**
 * Get messages for a channel
 */
export const getMessages = asyncHandler(
  async (req: AuthRequest, res: Response): Promise<void> => {
    if (!req.userId) {
      throw createError("Not authenticated", 401);
    }

    const { channelId } = req.params;
    const limit = parseInt(req.query.limit as string) || 50;
    const offset = parseInt(req.query.offset as string) || 0;

    if (limit > 100) {
      throw createError("Limit cannot exceed 100", 400);
    }

    // Check if channel exists and if user has access
    const channel = ChannelModel.findById(channelId);
    if (!channel) {
      throw createError("Channel not found", 404);
    }

    // For public channels, allow viewing even if not a member
    // For private channels, require membership
    if (
      channel.type === "private" &&
      !ChannelModel.isMember(channelId, req.userId)
    ) {
      throw createError("Access denied", 403);
    }

    // Auto-join public channel if not a member (for viewing messages)
    if (
      channel.type === "public" &&
      !ChannelModel.isMember(channelId, req.userId)
    ) {
      try {
        ChannelModel.joinChannel(channelId, req.userId);
      } catch (error) {
        // Ignore if already a member or other error
      }
    }

    try {
      const messages = MessageModel.findByChannelId(channelId, limit, offset);
      res.json({ messages });
    } catch (error) {
      if (error instanceof Error) {
        throw createError(error.message, 400);
      }
      throw error;
    }
  }
);

/**
 * Create a new message
 */
export const createMessage = asyncHandler(
  async (req: AuthRequest, res: Response): Promise<void> => {
    if (!req.userId) {
      throw createError("Not authenticated", 401);
    }

    const { channelId, content, type } = req.body;

    if (!channelId || !content) {
      throw createError("Channel ID and content are required", 400);
    }

    // Check if channel exists
    const channel = ChannelModel.findById(channelId);
    if (!channel) {
      throw createError("Channel not found", 404);
    }

    // For public channels, auto-join if not a member
    if (
      channel.type === "public" &&
      !ChannelModel.isMember(channelId, req.userId)
    ) {
      try {
        ChannelModel.joinChannel(channelId, req.userId);
      } catch (error) {
        // Ignore if already a member
      }
    }

    // For private channels, require membership
    if (
      channel.type === "private" &&
      !ChannelModel.isMember(channelId, req.userId)
    ) {
      throw createError(
        "You must be a member of this channel to send messages",
        403
      );
    }

    try {
      const message = MessageModel.create({
        channelId,
        userId: req.userId,
        content,
        type: type || "text",
      });

      // Get message with user info
      const messages = MessageModel.findByChannelId(channelId, 1, 0);
      const messageWithUser = messages.find((m) => m.id === message.id);

      res.status(201).json({ message: messageWithUser || message });
    } catch (error) {
      if (error instanceof Error) {
        throw createError(error.message, 400);
      }
      throw error;
    }
  }
);

/**
 * Update a message
 */
export const updateMessage = asyncHandler(
  async (req: AuthRequest, res: Response): Promise<void> => {
    if (!req.userId) {
      throw createError("Not authenticated", 401);
    }

    const { id } = req.params;
    const { content } = req.body;

    if (!content) {
      throw createError("Content is required", 400);
    }

    try {
      const message = MessageModel.update(id, req.userId, content);
      res.json({ message });
    } catch (error) {
      if (error instanceof Error) {
        throw createError(error.message, 400);
      }
      throw error;
    }
  }
);

/**
 * Delete a message
 */
export const deleteMessage = asyncHandler(
  async (req: AuthRequest, res: Response): Promise<void> => {
    if (!req.userId) {
      throw createError("Not authenticated", 401);
    }

    const { id } = req.params;

    try {
      MessageModel.delete(id, req.userId);
      res.json({ message: "Message deleted successfully" });
    } catch (error) {
      if (error instanceof Error) {
        throw createError(error.message, 400);
      }
      throw error;
    }
  }
);

/**
 * Mark channel as read
 */
export const markAsRead = asyncHandler(
  async (req: AuthRequest, res: Response): Promise<void> => {
    if (!req.userId) {
      throw createError("Not authenticated", 401);
    }

    const { channelId } = req.params;

    try {
      MessageModel.markAsRead(channelId, req.userId);
      res.json({ message: "Channel marked as read" });
    } catch (error) {
      if (error instanceof Error) {
        throw createError(error.message, 400);
      }
      throw error;
    }
  }
);
