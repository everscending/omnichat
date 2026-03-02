import { randomUUID } from "crypto";
import db from "../config/database.js";
import { validateChannelName } from "../utils/validation.js";

export interface Channel {
  id: string;
  name: string;
  description?: string | null;
  type: "public" | "private";
  createdBy: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface ChannelWithMembers extends Channel {
  members: string[];
  memberCount: number;
}

export interface CreateChannelData {
  name: string;
  description?: string;
  type: "public" | "private";
  createdBy: string;
}

export interface ChannelMember {
  id: string;
  channelId: string;
  userId: string;
  role: "admin" | "member";
  joinedAt: Date;
  lastReadAt?: Date | null;
  unreadCount: number;
}

/**
 * Channel model with database operations
 */
export class ChannelModel {
  /**
   * Create a new channel
   */
  static create(channelData: CreateChannelData): Channel {
    // Validate channel name
    if (!validateChannelName(channelData.name)) {
      throw new Error(
        "Channel name must be 1-50 characters and contain only letters, numbers, spaces, hyphens, and underscores"
      );
    }

    // Check if channel name already exists
    const existing = db
      .prepare("SELECT id FROM channels WHERE name = ?")
      .get(channelData.name) as { id: string } | undefined;

    if (existing) {
      throw new Error("Channel with this name already exists");
    }

    const id = randomUUID();
    const now = new Date().toISOString();

    db.prepare(
      `INSERT INTO channels (id, name, description, type, createdBy, createdAt, updatedAt)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    ).run(
      id,
      channelData.name,
      channelData.description || null,
      channelData.type,
      channelData.createdBy,
      now,
      now
    );

    // Add creator as admin member
    const memberId = randomUUID();
    db.prepare(
      `INSERT INTO channel_members (id, channelId, userId, role, joinedAt, unreadCount)
       VALUES (?, ?, ?, 'admin', ?, 0)`
    ).run(memberId, id, channelData.createdBy, now);

    return this.findById(id)!;
  }

  /**
   * Find channel by ID
   */
  static findById(id: string): Channel | null {
    const channel = db
      .prepare("SELECT * FROM channels WHERE id = ?")
      .get(id) as
      | {
          id: string;
          name: string;
          description: string | null;
          type: string;
          createdBy: string;
          createdAt: string;
          updatedAt: string;
        }
      | undefined;

    if (!channel) {
      return null;
    }

    return {
      ...channel,
      type: channel.type as "public" | "private",
      createdAt: new Date(channel.createdAt),
      updatedAt: new Date(channel.updatedAt),
    };
  }

  /**
   * Find channel by ID with members
   */
  static findByIdWithMembers(id: string): ChannelWithMembers | null {
    const channel = this.findById(id);
    if (!channel) {
      return null;
    }

    const members = db
      .prepare("SELECT userId FROM channel_members WHERE channelId = ?")
      .all(id) as Array<{ userId: string }>;

    return {
      ...channel,
      members: members.map((m) => m.userId),
      memberCount: members.length,
    };
  }

  /**
   * Get all channels for a user (channels they are a member of + all public channels)
   */
  static findByUserId(userId: string): Channel[] {
    // Get channels user is a member of
    const memberChannels = db
      .prepare(
        `SELECT c.* FROM channels c
         INNER JOIN channel_members cm ON c.id = cm.channelId
         WHERE cm.userId = ?`
      )
      .all(userId) as Array<{
      id: string;
      name: string;
      description: string | null;
      type: string;
      createdBy: string;
      createdAt: string;
      updatedAt: string;
    }>;

    // Get all public channels
    const publicChannels = db
      .prepare("SELECT * FROM channels WHERE type = 'public'")
      .all() as Array<{
      id: string;
      name: string;
      description: string | null;
      type: string;
      createdBy: string;
      createdAt: string;
      updatedAt: string;
    }>;

    // Combine and deduplicate (user might be member of public channels)
    const channelMap = new Map<
      string,
      {
        id: string;
        name: string;
        description: string | null;
        type: string;
        createdBy: string;
        createdAt: string;
        updatedAt: string;
      }
    >();

    // Add member channels first
    memberChannels.forEach((ch) => channelMap.set(ch.id, ch));
    // Add public channels (will not overwrite if already exists)
    publicChannels.forEach((ch) => {
      if (!channelMap.has(ch.id)) {
        channelMap.set(ch.id, ch);
      }
    });

    const allChannels = Array.from(channelMap.values());

    return allChannels
      .map((channel) => ({
        ...channel,
        type: channel.type as "public" | "private",
        createdAt: new Date(channel.createdAt),
        updatedAt: new Date(channel.updatedAt),
      }))
      .sort((a, b) => a.name.localeCompare(b.name));
  }

  /**
   * Get all public channels
   */
  static findPublicChannels(): Channel[] {
    const channels = db
      .prepare("SELECT * FROM channels WHERE type = 'public' ORDER BY name")
      .all() as Array<{
      id: string;
      name: string;
      description: string | null;
      type: string;
      createdBy: string;
      createdAt: string;
      updatedAt: string;
    }>;

    return channels.map((channel) => ({
      ...channel,
      type: channel.type as "public" | "private",
      createdAt: new Date(channel.createdAt),
      updatedAt: new Date(channel.updatedAt),
    }));
  }

  /**
   * Join a channel
   */
  static joinChannel(channelId: string, userId: string): void {
    // Check if channel exists
    const channel = this.findById(channelId);
    if (!channel) {
      throw new Error("Channel not found");
    }

    // Check if already a member
    const existing = db
      .prepare(
        "SELECT id FROM channel_members WHERE channelId = ? AND userId = ?"
      )
      .get(channelId, userId) as { id: string } | undefined;

    if (existing) {
      throw new Error("Already a member of this channel");
    }

    // Add member
    const memberId = randomUUID();
    const now = new Date().toISOString();
    db.prepare(
      `INSERT INTO channel_members (id, channelId, userId, role, joinedAt, unreadCount)
       VALUES (?, ?, ?, 'member', ?, 0)`
    ).run(memberId, channelId, userId, now);
  }

  /**
   * Leave a channel
   */
  static leaveChannel(channelId: string, userId: string): void {
    // Check if user is the creator (can't leave if creator)
    const channel = this.findById(channelId);
    if (!channel) {
      throw new Error("Channel not found");
    }

    if (channel.createdBy === userId) {
      throw new Error("Channel creator cannot leave the channel");
    }

    // Remove member
    const result = db
      .prepare("DELETE FROM channel_members WHERE channelId = ? AND userId = ?")
      .run(channelId, userId);

    if (result.changes === 0) {
      throw new Error("Not a member of this channel");
    }
  }

  /**
   * Get channel members
   */
  static getMembers(channelId: string): ChannelMember[] {
    const members = db
      .prepare(
        `SELECT id, channelId, userId, role, joinedAt, lastReadAt, unreadCount
         FROM channel_members
         WHERE channelId = ?
         ORDER BY joinedAt`
      )
      .all(channelId) as Array<{
      id: string;
      channelId: string;
      userId: string;
      role: string;
      joinedAt: string;
      lastReadAt: string | null;
      unreadCount: number;
    }>;

    return members.map((member) => ({
      ...member,
      role: member.role as "admin" | "member",
      joinedAt: new Date(member.joinedAt),
      lastReadAt: member.lastReadAt ? new Date(member.lastReadAt) : null,
    }));
  }

  /**
   * Check if user is member of channel
   */
  static isMember(channelId: string, userId: string): boolean {
    const member = db
      .prepare(
        "SELECT id FROM channel_members WHERE channelId = ? AND userId = ?"
      )
      .get(channelId, userId) as { id: string } | undefined;

    return !!member;
  }

  /**
   * Delete a channel (only by creator)
   */
  static delete(channelId: string, userId: string): void {
    const channel = this.findById(channelId);
    if (!channel) {
      throw new Error("Channel not found");
    }

    if (channel.createdBy !== userId) {
      throw new Error("Only the channel creator can delete the channel");
    }

    // Delete channel (cascade will delete members and messages)
    db.prepare("DELETE FROM channels WHERE id = ?").run(channelId);
  }
}
