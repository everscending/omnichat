import { Response } from "express";
import { AuthRequest } from "../middleware/auth.js";
import { UserModel } from "../models/User.js";
import { generateToken } from "../utils/jwt.js";
import { asyncHandler, createError } from "../middleware/errorHandler.js";

/**
 * Register a new user
 */
export const register = asyncHandler(async (req: AuthRequest, res: Response): Promise<void> => {
  const { username, email, password } = req.body;

  if (!username || !email || !password) {
    throw createError("Username, email, and password are required", 400, "MISSING_FIELDS");
  }

  try {
    // Create user
    const user = await UserModel.create({
      username: username.trim(),
      email: email.trim().toLowerCase(),
      password,
    });

    // Generate token
    const token = generateToken({
      userId: user.id,
      email: user.email,
      username: user.username,
    });

    res.status(201).json({
      token,
      user,
    });
  } catch (error) {
    if (error instanceof Error) {
      throw createError(error.message, 400, "VALIDATION_ERROR");
    }
    throw error;
  }
});

/**
 * Login user
 */
export const login = asyncHandler(async (req: AuthRequest, res: Response): Promise<void> => {
  const { email, password } = req.body;

  if (!email || !password) {
    throw createError("Email and password are required", 400, "MISSING_FIELDS");
  }

  // Find user by email
  const user = UserModel.findByEmail(email.trim().toLowerCase());

  if (!user) {
    throw createError("Invalid email or password", 401, "INVALID_CREDENTIALS");
  }

  // Verify password
  const isValidPassword = await UserModel.verifyPassword(user, password);

  if (!isValidPassword) {
    throw createError("Invalid email or password", 401, "INVALID_CREDENTIALS");
  }

  // Update user status to online
  UserModel.updateStatus(user.id, "online");

  // Get public user data
  const publicUser = UserModel.findById(user.id)!;

  // Generate token
  const token = generateToken({
    userId: user.id,
    email: user.email,
    username: user.username,
  });

  res.json({
    token,
    user: publicUser,
  });
});

/**
 * Get current authenticated user
 */
export const getMe = asyncHandler(async (req: AuthRequest, res: Response): Promise<void> => {
  if (!req.userId) {
    throw createError("Not authenticated", 401, "NOT_AUTHENTICATED");
  }

  const user = UserModel.findById(req.userId);

  if (!user) {
    throw createError("User not found", 404, "USER_NOT_FOUND");
  }

  res.json({ user });
});

