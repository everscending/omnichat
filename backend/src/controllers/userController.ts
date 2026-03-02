import { Response } from "express";
import { AuthRequest } from "../middleware/auth.js";
import { UserModel } from "../models/User.js";
import { asyncHandler, createError } from "../middleware/errorHandler.js";

/**
 * Get all users (for DM list)
 */
export const getAllUsers = asyncHandler(
  async (req: AuthRequest, res: Response): Promise<void> => {
    if (!req.userId) {
      throw createError("Not authenticated", 401);
    }

    const users = UserModel.findAll();
    // Filter out the current user
    const otherUsers = users.filter((user) => user.id !== req.userId);
    res.json({ users: otherUsers });
  }
);

