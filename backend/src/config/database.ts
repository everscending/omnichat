import Database from "better-sqlite3";
import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const dbPath =
  process.env.DB_PATH || path.join(__dirname, "../../database/omnichat.db");

// Create database connection
const db = new Database(dbPath);

// Enable foreign keys
db.pragma("foreign_keys = ON");

// Initialize database schema
export function initializeDatabase() {
  // Users table
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      username TEXT UNIQUE NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      avatar TEXT,
      status TEXT DEFAULT 'offline' CHECK(status IN ('online', 'away', 'busy', 'offline')),
      lastSeen DATETIME DEFAULT CURRENT_TIMESTAMP,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Channels table
  db.exec(`
    CREATE TABLE IF NOT EXISTS channels (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      description TEXT,
      type TEXT NOT NULL CHECK(type IN ('public', 'private')),
      createdBy TEXT NOT NULL,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (createdBy) REFERENCES users(id) ON DELETE CASCADE
    )
  `);

  // Channel members table
  db.exec(`
    CREATE TABLE IF NOT EXISTS channel_members (
      id TEXT PRIMARY KEY,
      channelId TEXT NOT NULL,
      userId TEXT NOT NULL,
      role TEXT DEFAULT 'member' CHECK(role IN ('admin', 'member')),
      joinedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      lastReadAt DATETIME,
      unreadCount INTEGER DEFAULT 0,
      FOREIGN KEY (channelId) REFERENCES channels(id) ON DELETE CASCADE,
      FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE,
      UNIQUE(channelId, userId)
    )
  `);

  // Messages table (supports both channel messages and direct messages)
  db.exec(`
    CREATE TABLE IF NOT EXISTS messages (
      id TEXT PRIMARY KEY,
      channelId TEXT,
      userId TEXT NOT NULL,
      recipientId TEXT,
      content TEXT NOT NULL,
      type TEXT DEFAULT 'text' CHECK(type IN ('text', 'system')),
      edited INTEGER DEFAULT 0,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (channelId) REFERENCES channels(id) ON DELETE CASCADE,
      FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (recipientId) REFERENCES users(id) ON DELETE CASCADE,
      CHECK((channelId IS NOT NULL AND recipientId IS NULL) OR (channelId IS NULL AND recipientId IS NOT NULL))
    )
  `);

  // Indexes for performance
  db.exec(`
    CREATE INDEX IF NOT EXISTS idx_messages_channelId ON messages(channelId);
    CREATE INDEX IF NOT EXISTS idx_messages_createdAt ON messages(createdAt);
    CREATE INDEX IF NOT EXISTS idx_channel_members_channelId ON channel_members(channelId);
    CREATE INDEX IF NOT EXISTS idx_channel_members_userId ON channel_members(userId);
  `);

  // Migration: Add recipientId column and make channelId nullable (for existing databases)
  try {
    // Check if recipientId column exists
    const tableInfo = db.prepare("PRAGMA table_info(messages)").all() as Array<{
      name: string;
      type: string;
    }>;
    const hasRecipientId = tableInfo.some((col) => col.name === "recipientId");
    const channelIdColumn = tableInfo.find((col) => col.name === "channelId");

    if (!hasRecipientId) {
      console.log("🔄 Migrating messages table to support DMs...");

      // SQLite doesn't support ALTER TABLE to modify column constraints directly
      // We need to recreate the table with the new schema
      db.exec(`
        -- Create new table with updated schema
        CREATE TABLE IF NOT EXISTS messages_new (
          id TEXT PRIMARY KEY,
          channelId TEXT,
          recipientId TEXT,
          userId TEXT NOT NULL,
          content TEXT NOT NULL,
          type TEXT DEFAULT 'text' CHECK(type IN ('text', 'system')),
          edited INTEGER DEFAULT 0,
          createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
          updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (channelId) REFERENCES channels(id) ON DELETE CASCADE,
          FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE,
          FOREIGN KEY (recipientId) REFERENCES users(id) ON DELETE CASCADE,
          CHECK((channelId IS NOT NULL AND recipientId IS NULL) OR (channelId IS NULL AND recipientId IS NOT NULL))
        );

        -- Copy existing data (only channel messages)
        INSERT INTO messages_new (id, channelId, userId, content, type, edited, createdAt, updatedAt)
        SELECT id, channelId, userId, content, type, edited, createdAt, updatedAt
        FROM messages;

        -- Drop old table
        DROP TABLE messages;

        -- Rename new table
        ALTER TABLE messages_new RENAME TO messages;
      `);

      // Recreate indexes
      db.exec(`
        CREATE INDEX IF NOT EXISTS idx_messages_channelId ON messages(channelId);
        CREATE INDEX IF NOT EXISTS idx_messages_recipientId ON messages(recipientId);
        CREATE INDEX IF NOT EXISTS idx_messages_userId ON messages(userId);
        CREATE INDEX IF NOT EXISTS idx_messages_createdAt ON messages(createdAt);
      `);

      console.log("✅ Migration completed successfully");
    } else {
      // Indexes might be missing, create them if needed
      db.exec(`
        CREATE INDEX IF NOT EXISTS idx_messages_recipientId ON messages(recipientId);
        CREATE INDEX IF NOT EXISTS idx_messages_userId ON messages(userId);
      `);
    }
  } catch (error) {
    console.error("❌ Migration error:", error);
    throw error;
  }

  console.log("✅ Database initialized successfully");
}

export default db;
