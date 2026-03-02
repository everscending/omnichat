import { Response } from "express";
import { AuthRequest } from "../middleware/auth.js";
import { ChannelModel } from "../models/Channel.js";
import { asyncHandler, createError } from "../middleware/errorHandler.js";
import { getIO } from "../socket/service.js";

/**
 * Get all channels for the authenticated user
 */
export const getChannels = asyncHandler(
  async (req: AuthRequest, res: Response): Promise<void> => {
    if (!req.userId) {
      throw createError("Not authenticated", 401);
    }

    const channels = ChannelModel.findByUserId(req.userId);
    res.json({ channels });
  }
);

/**
 * Get all public channels (for discovery)
 */
export const getPublicChannels = asyncHandler(
  async (req: AuthRequest, res: Response): Promise<void> => {
    const channels = ChannelModel.findPublicChannels();
    res.json({ channels });
  }
);

/**
 * Create a new channel
 */
export const createChannel = asyncHandler(
  async (req: AuthRequest, res: Response): Promise<void> => {
    if (!req.userId) {
      throw createError("Not authenticated", 401);
    }

    const { name, description, type } = req.body;

    if (!name) {
      throw createError("Channel name is required", 400);
    }

    if (type && type !== "public" && type !== "private") {
      throw createError("Channel type must be 'public' or 'private'", 400);
    }

    try {
      const channel = ChannelModel.create({
        name: name.trim(),
        description: description?.trim() || undefined,
        type: type || "public",
        createdBy: req.userId,
      });

      // Emit socket event for channel creation
      try {
        const io = getIO();
        io.emit("channel:created", channel);
      } catch (error) {
        // Socket.IO not available, continue anyway
        console.warn("Socket.IO not available for channel creation event");
      }

      res.status(201).json({ channel });
    } catch (error) {
      if (error instanceof Error) {
        throw createError(error.message, 400);
      }
      throw error;
    }
  }
);

/**
 * Get channel by ID
 */
export const getChannel = asyncHandler(
  async (req: AuthRequest, res: Response): Promise<void> => {
    if (!req.userId) {
      throw createError("Not authenticated", 401);
    }

    const { id } = req.params;
    const channel = ChannelModel.findByIdWithMembers(id);

    if (!channel) {
      throw createError("Channel not found", 404);
    }

    // Check if user is member (for private channels)
    if (channel.type === "private" && !channel.members.includes(req.userId)) {
      throw createError("Access denied", 403);
    }

    res.json({ channel });
  }
);

/**
 * Join a channel
 */
export const joinChannel = asyncHandler(
  async (req: AuthRequest, res: Response): Promise<void> => {
    if (!req.userId) {
      throw createError("Not authenticated", 401);
    }

    const { id } = req.params;

    try {
      ChannelModel.joinChannel(id, req.userId);
      const channel = ChannelModel.findByIdWithMembers(id);
      res.json({ channel, message: "Successfully joined channel" });
    } catch (error) {
      if (error instanceof Error) {
        throw createError(error.message, 400);
      }
      throw error;
    }
  }
);

/**
 * Leave a channel
 */
export const leaveChannel = asyncHandler(
  async (req: AuthRequest, res: Response): Promise<void> => {
    if (!req.userId) {
      throw createError("Not authenticated", 401);
    }

    const { id } = req.params;

    try {
      ChannelModel.leaveChannel(id, req.userId);
      res.json({ message: "Successfully left channel" });
    } catch (error) {
      if (error instanceof Error) {
        throw createError(error.message, 400);
      }
      throw error;
    }
  }
);

/**
 * Get channel members
 */
export const getChannelMembers = asyncHandler(
  async (req: AuthRequest, res: Response): Promise<void> => {
    if (!req.userId) {
      throw createError("Not authenticated", 401);
    }

    const { id } = req.params;

    // Check if user is member
    if (!ChannelModel.isMember(id, req.userId)) {
      throw createError("Access denied", 403);
    }

    const members = ChannelModel.getMembers(id);
    res.json({ members });
  }
);

/**
 * Delete a channel
 */
export const deleteChannel = asyncHandler(
  async (req: AuthRequest, res: Response): Promise<void> => {
    if (!req.userId) {
      throw createError("Not authenticated", 401);
    }

    const { id } = req.params;

    try {
      ChannelModel.delete(id, req.userId);
      
      // Emit socket event for channel deletion
      try {
        const io = getIO();
        io.emit("channel:deleted", { channelId: id });
      } catch (error) {
        console.warn("Socket.IO not available for channel deletion event");
      }
      
      res.json({ message: "Channel deleted successfully" });
    } catch (error) {
      if (error instanceof Error) {
        throw createError(error.message, 400);
      }
      throw error;
    }
  }
);

