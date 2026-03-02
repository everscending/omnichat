import bcrypt from "bcryptjs";
import { randomUUID } from "crypto";
import db from "../config/database.js";
import { validateEmail, validateUsername, validatePassword } from "../utils/validation.js";

export interface User {
  id: string;
  username: string;
  email: string;
  password: string;
  avatar?: string | null;
  status: "online" | "away" | "busy" | "offline";
  lastSeen: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateUserData {
  username: string;
  email: string;
  password: string;
}

export interface UserPublic {
  id: string;
  username: string;
  email: string;
  avatar?: string | null;
  status: "online" | "away" | "busy" | "offline";
  lastSeen: Date;
  createdAt: Date;
}

/**
 * User model with database operations
 */
export class UserModel {
  /**
   * Create a new user
   */
  static async create(userData: CreateUserData): Promise<UserPublic> {
    // Validate input
    if (!validateEmail(userData.email)) {
      throw new Error("Invalid email format");
    }

    if (!validateUsername(userData.username)) {
      throw new Error(
        "Username must be 3-20 characters and contain only letters, numbers, and underscores"
      );
    }

    const passwordValidation = validatePassword(userData.password);
    if (!passwordValidation.valid) {
      throw new Error(passwordValidation.message);
    }

    // Check if user already exists
    const existingUser = db
      .prepare("SELECT id FROM users WHERE email = ? OR username = ?")
      .get(userData.email, userData.username) as { id: string } | undefined;

    if (existingUser) {
      throw new Error("User with this email or username already exists");
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(userData.password, 10);

    // Create user
    const id = randomUUID();
    const now = new Date().toISOString();

    db.prepare(
      `INSERT INTO users (id, username, email, password, status, createdAt, updatedAt)
       VALUES (?, ?, ?, ?, 'offline', ?, ?)`
    ).run(id, userData.username, userData.email, hashedPassword, now, now);

    // Return user without password
    return this.findById(id)!;
  }

  /**
   * Find user by ID
   */
  static findById(id: string): UserPublic | null {
    const user = db
      .prepare(
        "SELECT id, username, email, avatar, status, lastSeen, createdAt, updatedAt FROM users WHERE id = ?"
      )
      .get(id) as
      | {
          id: string;
          username: string;
          email: string;
          avatar: string | null;
          status: string;
          lastSeen: string;
          createdAt: string;
          updatedAt: string;
        }
      | undefined;

    if (!user) {
      return null;
    }

    return {
      ...user,
      status: user.status as "online" | "away" | "busy" | "offline",
      lastSeen: new Date(user.lastSeen),
      createdAt: new Date(user.createdAt),
    };
  }

  /**
   * Find user by email
   */
  static findByEmail(email: string): User | null {
    const user = db
      .prepare("SELECT * FROM users WHERE email = ?")
      .get(email) as
      | {
          id: string;
          username: string;
          email: string;
          password: string;
          avatar: string | null;
          status: string;
          lastSeen: string;
          createdAt: string;
          updatedAt: string;
        }
      | undefined;

    if (!user) {
      return null;
    }

    return {
      ...user,
      status: user.status as "online" | "away" | "busy" | "offline",
      lastSeen: new Date(user.lastSeen),
      createdAt: new Date(user.createdAt),
      updatedAt: new Date(user.updatedAt),
    };
  }

  /**
   * Find user by username
   */
  static findByUsername(username: string): User | null {
    const user = db
      .prepare("SELECT * FROM users WHERE username = ?")
      .get(username) as
      | {
          id: string;
          username: string;
          email: string;
          password: string;
          avatar: string | null;
          status: string;
          lastSeen: string;
          createdAt: string;
          updatedAt: string;
        }
      | undefined;

    if (!user) {
      return null;
    }

    return {
      ...user,
      status: user.status as "online" | "away" | "busy" | "offline",
      lastSeen: new Date(user.lastSeen),
      createdAt: new Date(user.createdAt),
      updatedAt: new Date(user.updatedAt),
    };
  }

  /**
   * Verify password
   */
  static async verifyPassword(user: User, password: string): Promise<boolean> {
    return bcrypt.compare(password, user.password);
  }

  /**
   * Update user status
   */
  static updateStatus(userId: string, status: "online" | "away" | "busy" | "offline"): void {
    const now = new Date().toISOString();
    db.prepare("UPDATE users SET status = ?, lastSeen = ?, updatedAt = ? WHERE id = ?").run(
      status,
      now,
      now,
      userId
    );
  }

  /**
   * Get all users (for DM list)
   */
  static findAll(): UserPublic[] {
    const users = db
      .prepare(
        "SELECT id, username, email, avatar, status, lastSeen, createdAt, updatedAt FROM users ORDER BY username"
      )
      .all() as Array<{
      id: string;
      username: string;
      email: string;
      avatar: string | null;
      status: string;
      lastSeen: string;
      createdAt: string;
      updatedAt: string;
    }>;

    return users.map((user) => ({
      ...user,
      status: user.status as "online" | "away" | "busy" | "offline",
      lastSeen: new Date(user.lastSeen),
      createdAt: new Date(user.createdAt),
    }));
  }
}

