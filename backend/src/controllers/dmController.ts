import { Response } from "express";
import { AuthRequest } from "../middleware/auth.js";
import { MessageModel } from "../models/Message.js";
import { UserModel } from "../models/User.js";
import { asyncHandler, createError } from "../middleware/errorHandler.js";
import { getIO } from "../socket/service.js";

/**
 * Get all DM conversations for the authenticated user
 */
export const getConversations = asyncHandler(
  async (req: AuthRequest, res: Response): Promise<void> => {
    if (!req.userId) {
      throw createError("Not authenticated", 401);
    }

    const conversations = MessageModel.getDMConversations(req.userId);
    res.json({ conversations });
  }
);

/**
 * Get messages for a DM conversation
 */
export const getMessages = asyncHandler(
  async (req: AuthRequest, res: Response): Promise<void> => {
    if (!req.userId) {
      throw createError("Not authenticated", 401);
    }

    const { userId: otherUserId } = req.params;
    const limit = parseInt(req.query.limit as string) || 50;
    const offset = parseInt(req.query.offset as string) || 0;

    if (limit > 100) {
      throw createError("Limit cannot exceed 100", 400);
    }

    // Verify the other user exists
    const otherUser = UserModel.findById(otherUserId);
    if (!otherUser) {
      throw createError("User not found", 404);
    }

    const messages = MessageModel.findByDM(req.userId, otherUserId, limit, offset);
    res.json({ messages });
  }
);

/**
 * Send a direct message
 */
export const sendMessage = asyncHandler(
  async (req: AuthRequest, res: Response): Promise<void> => {
    if (!req.userId) {
      throw createError("Not authenticated", 401);
    }

    const { recipientId, content } = req.body;

    if (!recipientId || !content) {
      throw createError("Recipient ID and content are required", 400);
    }

    try {
      const message = MessageModel.create({
        recipientId,
        userId: req.userId,
        content,
        type: "text",
      });

      // Get message with user info
      const messages = MessageModel.findByDM(req.userId, recipientId, 1, 0);
      const messageWithUser = messages.find((m) => m.id === message.id);

      // Emit socket event to both users
      const io = getIO();
      if (io) {
        // Emit to sender
        io.to(`user:${req.userId}`).emit("dm:received", messageWithUser || message);
        // Emit to recipient
        io.to(`user:${recipientId}`).emit("dm:received", messageWithUser || message);
      }

      res.status(201).json({ message: messageWithUser || message });
    } catch (error) {
      if (error instanceof Error) {
        throw createError(error.message, 400);
      }
      throw error;
    }
  }
);

