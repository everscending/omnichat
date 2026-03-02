import { Server } from "socket.io";
import { AuthenticatedSocket } from "./auth.js";
import { MessageModel } from "../models/Message.js";
import { ChannelModel } from "../models/Channel.js";
import { UserModel } from "../models/User.js";
import db from "../config/database.js";

// Store typing users per channel
const typingUsers = new Map<
  string,
  Map<string, { username: string; timeout: NodeJS.Timeout }>
>();

// Store typing users per DM conversation (key: "userId1:userId2" sorted)
const dmTypingUsers = new Map<
  string,
  Map<string, { username: string; timeout: NodeJS.Timeout }>
>();

/**
 * Setup Socket.IO event handlers
 */
export function setupSocketHandlers(io: Server): void {
  // Authenticate socket connection
  io.use(async (socket: AuthenticatedSocket, next) => {
    try {
      const token =
        socket.handshake.auth.token || socket.handshake.headers.authorization;

      if (!token) {
        return next(new Error("Authentication token required"));
      }

      const actualToken = token.startsWith("Bearer ")
        ? token.substring(7)
        : token;

      // Verify token
      const { verifyToken } = await import("../utils/jwt.js");
      const payload = verifyToken(actualToken);

      // Get user from database
      const user = db
        .prepare("SELECT id, username, email FROM users WHERE id = ?")
        .get(payload.userId) as
        | { id: string; username: string; email: string }
        | undefined;

      if (!user) {
        return next(new Error("User not found"));
      }

      socket.userId = user.id;
      socket.username = user.username;
      next();
    } catch (error) {
      if (error instanceof Error) {
        return next(new Error(error.message));
      }
      next(new Error("Authentication failed"));
    }
  });

  io.on("connection", (socket: AuthenticatedSocket) => {
    if (!socket.userId || !socket.username) {
      socket.disconnect();
      return;
    }

    console.log(`User connected: ${socket.username} (${socket.userId})`);

    // Update user status to online
    UserModel.updateStatus(socket.userId, "online");
    io.emit("user:online", { userId: socket.userId });

    // Join user's channels
    const userChannels = ChannelModel.findByUserId(socket.userId);
    userChannels.forEach((channel) => {
      socket.join(`channel:${channel.id}`);
    });

    // Join user's personal room for DMs
    socket.join(`user:${socket.userId}`);

    // Handle authentication confirmation
    socket.emit("authenticated", {
      user: {
        id: socket.userId,
        username: socket.username,
      },
    });

    // Handle message sending
    socket.on(
      "message:send",
      async (data: {
        channelId: string;
        content: string;
        type?: "text" | "system";
      }) => {
        try {
          // Check if channel exists
          const channel = ChannelModel.findById(data.channelId);
          if (!channel) {
            socket.emit("error", { message: "Channel not found" });
            return;
          }

          // For public channels, auto-join if not a member
          if (
            channel.type === "public" &&
            !ChannelModel.isMember(data.channelId, socket.userId!)
          ) {
            try {
              ChannelModel.joinChannel(data.channelId, socket.userId!);
              // Join socket room
              socket.join(`channel:${data.channelId}`);
            } catch (error) {
              // Ignore if already a member
            }
          }

          // For private channels, require membership
          if (
            channel.type === "private" &&
            !ChannelModel.isMember(data.channelId, socket.userId!)
          ) {
            socket.emit("error", { message: "Not a member of this channel" });
            return;
          }

          // Ensure socket is in the channel room
          socket.join(`channel:${data.channelId}`);

          // Create message
          const message = MessageModel.create({
            channelId: data.channelId,
            userId: socket.userId!,
            content: data.content,
            type: data.type || "text",
          });

          // Get message with user info
          const messages = MessageModel.findByChannelId(data.channelId, 1, 0);
          const messageWithUser = messages.find((m) => m.id === message.id);

          if (messageWithUser) {
            // Ensure sender is in the room
            socket.join(`channel:${data.channelId}`);

            // Broadcast to channel room (all users in the room will receive it)
            console.log(
              `📤 Broadcasting message to channel:${data.channelId}`,
              {
                messageId: messageWithUser.id,
                channelId: data.channelId,
                room: `channel:${data.channelId}`,
              }
            );

            // Emit to all in the channel room
            io.to(`channel:${data.channelId}`).emit(
              "message:received",
              messageWithUser
            );
          } else {
            console.error(
              "❌ Could not find message with user info:",
              message.id
            );
          }
        } catch (error) {
          socket.emit("error", {
            message:
              error instanceof Error ? error.message : "Failed to send message",
          });
        }
      }
    );

    // Handle typing start
    socket.on("typing:start", (data: { channelId: string }) => {
      if (!ChannelModel.isMember(data.channelId, socket.userId!)) {
        return;
      }

      const channelId = data.channelId;
      if (!typingUsers.has(channelId)) {
        typingUsers.set(channelId, new Map());
      }

      const channelTyping = typingUsers.get(channelId)!;

      // Clear existing timeout
      if (channelTyping.has(socket.userId!)) {
        clearTimeout(channelTyping.get(socket.userId!)!.timeout);
      }

      // Set new timeout (stop typing after 3 seconds)
      const timeout = setTimeout(() => {
        socket.emit("typing:stop", { channelId });
      }, 3000);

      channelTyping.set(socket.userId!, {
        username: socket.username!,
        timeout,
      });

      // Broadcast typing indicator
      socket.to(`channel:${data.channelId}`).emit("typing:indicator", {
        channelId: data.channelId,
        userId: socket.userId!,
        username: socket.username!,
        isTyping: true,
      });
    });

    // Handle typing stop
    socket.on("typing:stop", (data: { channelId: string }) => {
      const channelId = data.channelId;
      const channelTyping = typingUsers.get(channelId);

      if (channelTyping && channelTyping.has(socket.userId!)) {
        clearTimeout(channelTyping.get(socket.userId!)!.timeout);
        channelTyping.delete(socket.userId!);

        // Broadcast typing stop
        socket.to(`channel:${data.channelId}`).emit("typing:indicator", {
          channelId: data.channelId,
          userId: socket.userId!,
          username: socket.username!,
          isTyping: false,
        });
      }
    });

    // Handle presence update
    socket.on(
      "presence:update",
      (data: { status: "online" | "away" | "busy" | "offline" }) => {
        UserModel.updateStatus(socket.userId!, data.status);
        io.emit("presence:changed", {
          userId: socket.userId!,
          status: data.status,
        });
      }
    );

    // Handle direct message sending
    socket.on(
      "dm:send",
      async (data: { recipientId: string; content: string }) => {
        try {
          // Validate recipient
          if (!data.recipientId || !data.content) {
            socket.emit("error", {
              message: "Recipient ID and content are required",
            });
            return;
          }

          // Create message
          const message = MessageModel.create({
            recipientId: data.recipientId,
            userId: socket.userId!,
            content: data.content,
            type: "text",
          });

          // Get message with user info
          const messages = MessageModel.findByDM(
            socket.userId!,
            data.recipientId,
            1,
            0
          );
          const messageWithUser = messages.find((m) => m.id === message.id);

          if (messageWithUser) {
            // Emit to sender
            socket.emit("dm:received", messageWithUser);
            // Emit to recipient
            io.to(`user:${data.recipientId}`).emit(
              "dm:received",
              messageWithUser
            );
          }
        } catch (error) {
          socket.emit("error", {
            message:
              error instanceof Error ? error.message : "Failed to send DM",
          });
        }
      }
    );

    // Handle DM typing start
    socket.on("dm:typing:start", (data: { recipientId: string }) => {
      const conversationKey = [socket.userId!, data.recipientId]
        .sort()
        .join(":");

      if (!dmTypingUsers.has(conversationKey)) {
        dmTypingUsers.set(conversationKey, new Map());
      }

      const conversationTyping = dmTypingUsers.get(conversationKey)!;

      // Clear existing timeout
      if (conversationTyping.has(socket.userId!)) {
        clearTimeout(conversationTyping.get(socket.userId!)!.timeout);
      }

      // Set new timeout (stop typing after 3 seconds)
      const timeout = setTimeout(() => {
        socket.emit("dm:typing:stop", { recipientId: data.recipientId });
      }, 3000);

      conversationTyping.set(socket.userId!, {
        username: socket.username!,
        timeout,
      });

      // Broadcast typing indicator to recipient
      io.to(`user:${data.recipientId}`).emit("dm:typing:indicator", {
        recipientId: data.recipientId,
        userId: socket.userId!,
        username: socket.username!,
        isTyping: true,
      });
    });

    // Handle DM typing stop
    socket.on("dm:typing:stop", (data: { recipientId: string }) => {
      const conversationKey = [socket.userId!, data.recipientId]
        .sort()
        .join(":");
      const conversationTyping = dmTypingUsers.get(conversationKey);

      if (conversationTyping && conversationTyping.has(socket.userId!)) {
        clearTimeout(conversationTyping.get(socket.userId!)!.timeout);
        conversationTyping.delete(socket.userId!);

        // Broadcast typing stop to recipient
        io.to(`user:${data.recipientId}`).emit("dm:typing:indicator", {
          recipientId: data.recipientId,
          userId: socket.userId!,
          username: socket.username!,
          isTyping: false,
        });
      }
    });

    // Handle channel join
    socket.on("channel:join", (data: { channelId: string }) => {
      // Check if channel exists and user has access
      const channel = ChannelModel.findById(data.channelId);
      if (!channel) {
        console.error(`❌ Channel not found: ${data.channelId}`);
        return;
      }

      // For public channels, auto-join if not a member
      if (
        channel.type === "public" &&
        !ChannelModel.isMember(data.channelId, socket.userId!)
      ) {
        try {
          ChannelModel.joinChannel(data.channelId, socket.userId!);
          console.log(
            `✅ Auto-joined user ${socket.userId!} to public channel ${
              data.channelId
            }`
          );
        } catch (error) {
          // Ignore if already a member
        }
      }

      // Join socket room
      socket.join(`channel:${data.channelId}`);
      console.log(
        `🔗 User ${socket.userId!} joined socket room: channel:${
          data.channelId
        }`
      );

      socket.to(`channel:${data.channelId}`).emit("channel:joined", {
        channelId: data.channelId,
        userId: socket.userId!,
      });
    });

    // Handle channel leave
    socket.on("channel:leave", (data: { channelId: string }) => {
      socket.leave(`channel:${data.channelId}`);
      socket.to(`channel:${data.channelId}`).emit("channel:left", {
        channelId: data.channelId,
        userId: socket.userId!,
      });
    });

    // Handle disconnect
    socket.on("disconnect", () => {
      console.log(`User disconnected: ${socket.username} (${socket.userId})`);

      // Update user status to offline
      if (socket.userId) {
        UserModel.updateStatus(socket.userId, "offline");
        io.emit("user:offline", { userId: socket.userId });
      }

      // Clean up typing indicators
      typingUsers.forEach((channelTyping, channelId) => {
        if (channelTyping.has(socket.userId!)) {
          clearTimeout(channelTyping.get(socket.userId!)!.timeout);
          channelTyping.delete(socket.userId!);

          socket.to(`channel:${channelId}`).emit("typing:indicator", {
            channelId,
            userId: socket.userId!,
            username: socket.username!,
            isTyping: false,
          });
        }
      });
    });
  });

  // Handle channel creation (from REST API)
  // This will be called from the channel controller
  io.on("channel:created", (channel: any) => {
    // Channel creator is automatically joined
    // Other users can see public channels
    io.emit("channel:created", channel);
  });

  // Handle channel deletion
  io.on("channel:deleted", (data: { channelId: string }) => {
    io.emit("channel:deleted", { channelId: data.channelId });
  });
}
