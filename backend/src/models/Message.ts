import { randomUUID } from "crypto";
import db from "../config/database.js";
import { ChannelModel } from "./Channel.js";

export interface Message {
  id: string;
  channelId?: string;
  recipientId?: string;
  userId: string;
  content: string;
  type: "text" | "system";
  edited: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface MessageWithUser extends Message {
  user: {
    id: string;
    username: string;
    email: string;
    avatar?: string | null;
  };
}

export interface CreateMessageData {
  channelId?: string;
  recipientId?: string;
  userId: string;
  content: string;
  type?: "text" | "system";
}

/**
 * Message model with database operations
 */
export class MessageModel {
  /**
   * Create a new message
   */
  static create(messageData: CreateMessageData): Message {
    // Validate content
    if (!messageData.content || messageData.content.trim().length === 0) {
      throw new Error("Message content cannot be empty");
    }

    if (messageData.content.length > 5000) {
      throw new Error("Message content cannot exceed 5000 characters");
    }

    // Validate that either channelId or recipientId is provided, but not both
    if (!messageData.channelId && !messageData.recipientId) {
      throw new Error("Either channelId or recipientId must be provided");
    }
    if (messageData.channelId && messageData.recipientId) {
      throw new Error("Cannot specify both channelId and recipientId");
    }

    // For channel messages, check if user is member
    if (messageData.channelId) {
      if (!ChannelModel.isMember(messageData.channelId, messageData.userId)) {
        throw new Error("User is not a member of this channel");
      }
    }

    // For DM messages, validate recipient exists and is not the sender
    if (messageData.recipientId) {
      if (messageData.recipientId === messageData.userId) {
        throw new Error("Cannot send DM to yourself");
      }
      // Check if recipient exists
      const recipient = db
        .prepare("SELECT id FROM users WHERE id = ?")
        .get(messageData.recipientId);
      if (!recipient) {
        throw new Error("Recipient not found");
      }
    }

    const id = randomUUID();
    const now = new Date().toISOString();
    const type = messageData.type || "text";

    db.prepare(
      `INSERT INTO messages (id, channelId, recipientId, userId, content, type, edited, createdAt, updatedAt)
       VALUES (?, ?, ?, ?, ?, ?, 0, ?, ?)`
    ).run(
      id,
      messageData.channelId || null,
      messageData.recipientId || null,
      messageData.userId,
      messageData.content.trim(),
      type,
      now,
      now
    );

    // Update channel member read status (only for channel messages)
    if (messageData.channelId) {
      // Update lastReadAt for the sender
      db.prepare(
        `UPDATE channel_members
         SET lastReadAt = ?, unreadCount = 0
         WHERE channelId = ? AND userId = ?`
      ).run(now, messageData.channelId, messageData.userId);

      // Increment unread count for other members
      db.prepare(
        `UPDATE channel_members
         SET unreadCount = unreadCount + 1
         WHERE channelId = ? AND userId != ?`
      ).run(messageData.channelId, messageData.userId);
    }

    return this.findById(id)!;
  }

  /**
   * Find message by ID
   */
  static findById(id: string): Message | null {
    const message = db
      .prepare("SELECT * FROM messages WHERE id = ?")
      .get(id) as
      | {
          id: string;
          channelId: string;
          userId: string;
          content: string;
          type: string;
          edited: number;
          createdAt: string;
          updatedAt: string;
        }
      | undefined;

    if (!message) {
      return null;
    }

    return {
      ...message,
      type: message.type as "text" | "system",
      edited: message.edited === 1,
      createdAt: new Date(message.createdAt),
      updatedAt: new Date(message.updatedAt),
    };
  }

  /**
   * Get messages for a direct message conversation between two users
   */
  static findByDM(
    userId1: string,
    userId2: string,
    limit: number = 50,
    offset: number = 0
  ): MessageWithUser[] {
    const messages = db
      .prepare(
        `SELECT m.*, u.id as user_id, u.username, u.email, u.avatar
         FROM messages m
         INNER JOIN users u ON m.userId = u.id
         WHERE ((m.userId = ? AND m.recipientId = ?) OR (m.userId = ? AND m.recipientId = ?))
           AND m.channelId IS NULL
         ORDER BY m.createdAt DESC
         LIMIT ? OFFSET ?`
      )
      .all(userId1, userId2, userId2, userId1, limit, offset) as Array<{
      id: string;
      channelId: string | null;
      recipientId: string | null;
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

    return messages
      .map((msg) => ({
        id: msg.id,
        channelId: msg.channelId || undefined,
        recipientId: msg.recipientId || undefined,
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
      }))
      .reverse(); // Reverse to show oldest first
  }

  /**
   * Get messages for a channel with pagination
   */
  static findByChannelId(
    channelId: string,
    limit: number = 50,
    offset: number = 0
  ): MessageWithUser[] {
    const messages = db
      .prepare(
        `SELECT m.*, u.id as user_id, u.username, u.email, u.avatar
         FROM messages m
         INNER JOIN users u ON m.userId = u.id
         WHERE m.channelId = ?
         ORDER BY m.createdAt DESC
         LIMIT ? OFFSET ?`
      )
      .all(channelId, limit, offset) as Array<{
      id: string;
      channelId: string | null;
      recipientId: string | null;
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

    return messages
      .map((msg) => ({
        id: msg.id,
        channelId: msg.channelId || undefined,
        recipientId: msg.recipientId || undefined,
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
      }))
      .reverse(); // Reverse to show oldest first
  }

  /**
   * Get all users the current user has DM conversations with
   */
  static getDMConversations(userId: string): Array<{
    userId: string;
    username: string;
    email: string;
    avatar: string | null;
    lastMessage: string;
    lastMessageAt: Date;
    unreadCount: number;
  }> {
    const conversations = db
      .prepare(
        `SELECT DISTINCT
           CASE 
             WHEN m.userId = ? THEN m.recipientId
             ELSE m.userId
           END as otherUserId,
           u.id as user_id,
           u.username,
           u.email,
           u.avatar,
           (SELECT content FROM messages m2 
            WHERE ((m2.userId = ? AND m2.recipientId = u.id) OR (m2.userId = u.id AND m2.recipientId = ?))
              AND m2.channelId IS NULL
            ORDER BY m2.createdAt DESC LIMIT 1) as lastMessage,
           (SELECT createdAt FROM messages m2 
            WHERE ((m2.userId = ? AND m2.recipientId = u.id) OR (m2.userId = u.id AND m2.recipientId = ?))
              AND m2.channelId IS NULL
            ORDER BY m2.createdAt DESC LIMIT 1) as lastMessageAt
         FROM messages m
         INNER JOIN users u ON (
           CASE 
             WHEN m.userId = ? THEN m.recipientId = u.id
             ELSE m.userId = u.id
           END
         )
         WHERE (m.userId = ? OR m.recipientId = ?) AND m.channelId IS NULL
         GROUP BY otherUserId
         ORDER BY lastMessageAt DESC`
      )
      .all(
        userId,
        userId,
        userId,
        userId,
        userId,
        userId,
        userId,
        userId
      ) as Array<{
      otherUserId: string;
      user_id: string;
      username: string;
      email: string;
      avatar: string | null;
      lastMessage: string | null;
      lastMessageAt: string | null;
    }>;

    return conversations
      .filter((conv) => conv.lastMessageAt) // Only include conversations with messages
      .map((conv) => ({
        userId: conv.user_id,
        username: conv.username,
        email: conv.email,
        avatar: conv.avatar,
        lastMessage: conv.lastMessage || "",
        lastMessageAt: new Date(conv.lastMessageAt!),
        unreadCount: 0, // TODO: Implement unread count for DMs
      }));
  }

  /**
   * Update a message
   */
  static update(messageId: string, userId: string, content: string): Message {
    const message = this.findById(messageId);
    if (!message) {
      throw new Error("Message not found");
    }

    if (message.userId !== userId) {
      throw new Error("You can only edit your own messages");
    }

    if (!content || content.trim().length === 0) {
      throw new Error("Message content cannot be empty");
    }

    if (content.length > 5000) {
      throw new Error("Message content cannot exceed 5000 characters");
    }

    const now = new Date().toISOString();
    db.prepare(
      `UPDATE messages SET content = ?, edited = 1, updatedAt = ? WHERE id = ?`
    ).run(content.trim(), now, messageId);

    return this.findById(messageId)!;
  }

  /**
   * Delete a message
   */
  static delete(messageId: string, userId: string): void {
    const message = this.findById(messageId);
    if (!message) {
      throw new Error("Message not found");
    }

    if (message.userId !== userId) {
      throw new Error("You can only delete your own messages");
    }

    db.prepare("DELETE FROM messages WHERE id = ?").run(messageId);
  }

  /**
   * Mark channel as read for a user
   */
  static markAsRead(channelId: string, userId: string): void {
    const now = new Date().toISOString();
    db.prepare(
      `UPDATE channel_members
       SET lastReadAt = ?, unreadCount = 0
       WHERE channelId = ? AND userId = ?`
    ).run(now, channelId, userId);
  }

  /**
   * Get unread count for a channel
   */
  static getUnreadCount(channelId: string, userId: string): number {
    const member = db
      .prepare(
        "SELECT unreadCount FROM channel_members WHERE channelId = ? AND userId = ?"
      )
      .get(channelId, userId) as { unreadCount: number } | undefined;

    return member?.unreadCount || 0;
  }
}
