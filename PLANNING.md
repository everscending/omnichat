# OmniChat - Project Planning Document

## 1. Project Structure

```
omnichat/
├── frontend/                    # Next.js App Router application
│   ├── app/
│   │   ├── layout.tsx          # Root layout with providers
│   │   ├── page.tsx            # Landing/login page
│   │   ├── dashboard/
│   │   │   └── page.tsx        # Main chat dashboard
│   │   ├── api/                # Next.js API routes (optional proxy)
│   │   └── (auth)/
│   │       ├── login/
│   │       │   └── page.tsx
│   │       └── signup/
│   │           └── page.tsx
│   ├── components/
│   │   ├── layout/
│   │   │   ├── Sidebar.tsx     # Main sidebar with channels/DMs
│   │   │   ├── ChannelList.tsx # List of channels
│   │   │   ├── DMList.tsx      # List of direct messages
│   │   │   ├── UserList.tsx    # Online users list
│   │   │   └── Header.tsx      # Top header bar
│   │   ├── chat/
│   │   │   ├── MessageWindow.tsx    # Main message display area
│   │   │   ├── MessageList.tsx      # Scrollable message list
│   │   │   ├── MessageItem.tsx      # Individual message component
│   │   │   ├── MessageComposer.tsx  # Message input area
│   │   │   ├── TypingIndicator.tsx  # Shows who's typing
│   │   │   └── ChannelHeader.tsx    # Channel info header
│   │   ├── modals/
│   │   │   ├── CreateChannelModal.tsx
│   │   │   ├── UserProfileModal.tsx
│   │   │   └── SearchModal.tsx
│   │   ├── ui/
│   │   │   ├── Button.tsx
│   │   │   ├── Input.tsx
│   │   │   ├── Avatar.tsx
│   │   │   └── Badge.tsx
│   │   └── providers/
│   │       ├── SocketProvider.tsx    # WebSocket context
│   │       ├── AuthProvider.tsx      # Authentication context
│   │       └── ChatProvider.tsx      # Chat state context
│   ├── lib/
│   │   ├── api.ts              # API client functions
│   │   ├── socket.ts           # Socket.IO client setup
│   │   ├── utils.ts            # Utility functions
│   │   └── markdown.ts         # Markdown parser/renderer
│   ├── hooks/
│   │   ├── useSocket.ts        # Socket.IO hook
│   │   ├── useAuth.ts          # Authentication hook
│   │   ├── useMessages.ts      # Messages hook
│   │   └── useChannels.ts      # Channels hook
│   ├── types/
│   │   ├── user.ts             # User type definitions
│   │   ├── channel.ts          # Channel type definitions
│   │   ├── message.ts          # Message type definitions
│   │   └── socket.ts           # Socket event types
│   ├── store/                  # State management (Zustand)
│   │   ├── authStore.ts
│   │   ├── channelStore.ts
│   │   ├── messageStore.ts
│   │   └── uiStore.ts
│   ├── styles/
│   │   └── globals.css         # Global styles + Tailwind imports
│   ├── public/
│   │   └── (avatars, icons)
│   ├── package.json
│   ├── tsconfig.json
│   ├── tailwind.config.js
│   └── next.config.js
│
├── backend/                    # Node.js/Express backend
│   ├── src/
│   │   ├── server.js           # Main server entry point
│   │   ├── config/
│   │   │   ├── database.js     # DB connection (SQLite/MongoDB)
│   │   │   └── socket.js       # Socket.IO setup
│   │   ├── routes/
│   │   │   ├── auth.js         # Authentication routes
│   │   │   ├── users.js        # User routes
│   │   │   ├── channels.js     # Channel routes
│   │   │   └── messages.js     # Message routes
│   │   ├── controllers/
│   │   │   ├── authController.js
│   │   │   ├── userController.js
│   │   │   ├── channelController.js
│   │   │   └── messageController.js
│   │   ├── models/
│   │   │   ├── User.js
│   │   │   ├── Channel.js
│   │   │   ├── Message.js
│   │   │   └── ChannelMember.js
│   │   ├── middleware/
│   │   │   ├── auth.js         # JWT authentication
│   │   │   └── errorHandler.js
│   │   ├── utils/
│   │   │   ├── jwt.js
│   │   │   └── validation.js
│   │   └── socket/
│   │       └── handlers.js     # Socket.IO event handlers
│   ├── database/
│   │   └── schema.sql          # SQLite schema (if using SQLite)
│   ├── package.json
│   └── .env.example
│
├── shared/                     # Shared types/utilities (optional)
│   └── types.ts
│
├── README.md
├── .gitignore
└── PLANNING.md                 # This file
```

## 2. Component Breakdown

### 2.1 Layout Components

#### **Sidebar.tsx**
- Main navigation sidebar
- Contains ChannelList, DMList, UserList
- User profile section at bottom
- Collapsible on mobile

#### **ChannelList.tsx**
- List of public/private channels user is member of
- Create channel button
- Channel search/filter
- Unread message indicators
- Active channel highlight

#### **DMList.tsx**
- List of direct message conversations
- User avatars and names
- Last message preview
- Unread indicators

#### **UserList.tsx**
- Online/offline user indicators
- User presence status (online, away, busy, offline)
- Click to start DM

#### **Header.tsx**
- Current channel/DM name
- Channel description (if channel)
- Member count
- Search button
- User menu

### 2.2 Chat Components

#### **MessageWindow.tsx**
- Container for message list and composer
- Handles scroll behavior
- Auto-scroll to bottom on new messages

#### **MessageList.tsx**
- Virtualized or paginated message list
- Group messages by date
- Load more messages (pagination)

#### **MessageItem.tsx**
- Message content with markdown rendering
- User avatar and name
- Timestamp
- Edit/delete actions (if own message)
- Reactions (future enhancement)

#### **MessageComposer.tsx**
- Textarea for message input
- Send button
- Character count
- Markdown preview toggle
- File upload (future enhancement)
- Emoji picker (future enhancement)

#### **TypingIndicator.tsx**
- Shows "User is typing..." when typing event received
- Multiple users typing support

#### **ChannelHeader.tsx**
- Channel name and description
- Member list button
- Channel settings (if admin)

### 2.3 Modal Components

#### **CreateChannelModal.tsx**
- Channel name input
- Channel description
- Public/Private toggle
- Create/Cancel buttons

#### **UserProfileModal.tsx**
- User avatar
- User name and status
- Start DM button
- User info display

#### **SearchModal.tsx**
- Search input
- Filter by channels/messages/users
- Search results display

### 2.4 UI Components (Reusable)

#### **Button.tsx**
- Variants: primary, secondary, danger, ghost
- Sizes: sm, md, lg
- Loading state

#### **Input.tsx**
- Text input with variants
- Error states
- Icons support

#### **Avatar.tsx**
- User avatar with fallback initials
- Online indicator
- Size variants

#### **Badge.tsx**
- Unread count badges
- Status badges

## 3. API Endpoints

### 3.1 Authentication Routes (`/api/auth`)

```
POST   /api/auth/register      # User registration
POST   /api/auth/login         # User login
POST   /api/auth/logout        # User logout
GET    /api/auth/me            # Get current user
POST   /api/auth/refresh       # Refresh JWT token
```

### 3.2 User Routes (`/api/users`)

```
GET    /api/users              # Get all users (for DM list)
GET    /api/users/:id          # Get user by ID
PUT    /api/users/:id          # Update user profile
PUT    /api/users/:id/status   # Update user status (online/away/busy)
GET    /api/users/:id/avatar   # Get user avatar
```

### 3.3 Channel Routes (`/api/channels`)

```
GET    /api/channels           # Get user's channels
POST   /api/channels           # Create new channel
GET    /api/channels/:id       # Get channel details
PUT    /api/channels/:id       # Update channel (admin only)
DELETE /api/channels/:id       # Delete channel (admin only)
POST   /api/channels/:id/join  # Join channel
POST   /api/channels/:id/leave # Leave channel
GET    /api/channels/:id/members # Get channel members
```

### 3.4 Message Routes (`/api/messages`)

```
GET    /api/messages/:channelId  # Get messages for channel
POST   /api/messages             # Create new message
PUT    /api/messages/:id         # Update message (own message only)
DELETE /api/messages/:id         # Delete message (own message only)
GET    /api/messages/search      # Search messages (query param)
```

## 4. WebSocket Events (Socket.IO)

### 4.1 Connection Events

```
connect              # Client connects
disconnect           # Client disconnects
error                # Connection error
```

### 4.2 Authentication Events

```
authenticate         # Client sends: { token }
authenticated        # Server confirms: { user }
unauthorized         # Server rejects authentication
```

### 4.3 Message Events

```
message:send         # Client sends: { channelId, content, type }
message:received     # Server broadcasts: { id, channelId, userId, content, timestamp, user }
message:updated      # Server broadcasts: { id, content, updatedAt }
message:deleted      # Server broadcasts: { id, channelId }
```

### 4.4 Typing Events

```
typing:start         # Client sends: { channelId }
typing:stop          # Client sends: { channelId }
typing:indicator     # Server broadcasts: { channelId, userId, username, isTyping }
```

### 4.5 Channel Events

```
channel:created      # Server broadcasts: { channel }
channel:updated      # Server broadcasts: { channel }
channel:deleted      # Server broadcasts: { channelId }
channel:joined       # Server broadcasts: { channelId, userId }
channel:left         # Server broadcasts: { channelId, userId }
```

### 4.6 Presence Events

```
presence:update      # Client sends: { status } (online/away/busy/offline)
presence:changed     # Server broadcasts: { userId, status }
user:online          # Server broadcasts: { userId }
user:offline         # Server broadcasts: { userId }
```

### 4.7 Notification Events

```
notification:new     # Server sends: { type, channelId, message, unreadCount }
```

## 5. Data Models

### 5.1 User Model

```typescript
{
  id: string;
  username: string;
  email: string;
  password: string; // hashed
  avatar?: string;
  status: 'online' | 'away' | 'busy' | 'offline';
  lastSeen: Date;
  createdAt: Date;
  updatedAt: Date;
}
```

### 5.2 Channel Model

```typescript
{
  id: string;
  name: string;
  description?: string;
  type: 'public' | 'private';
  createdBy: string; // userId
  members: string[]; // userIds
  createdAt: Date;
  updatedAt: Date;
}
```

### 5.3 Message Model

```typescript
{
  id: string;
  channelId: string;
  userId: string;
  content: string;
  type: 'text' | 'system';
  edited: boolean;
  createdAt: Date;
  updatedAt: Date;
}
```

### 5.4 ChannelMember Model (Junction Table)

```typescript
{
  id: string;
  channelId: string;
  userId: string;
  role: 'admin' | 'member';
  joinedAt: Date;
  lastReadAt?: Date;
  unreadCount: number;
}
```

## 6. State Management Strategy

### 6.1 Zustand Stores

#### **authStore.ts**
- Current user
- Auth token
- Login/logout actions
- Auth status

#### **channelStore.ts**
- Channels list
- Active channel
- Channel members
- Channel actions (create, join, leave)

#### **messageStore.ts**
- Messages by channelId
- Typing indicators
- Unread counts
- Message actions (send, edit, delete)

#### **uiStore.ts**
- Sidebar open/closed
- Active modal
- Theme (light/dark)
- Search query

## 7. Technology Decisions

### 7.1 Frontend
- **Next.js 14+** (App Router) - Server-side rendering, routing
- **TypeScript** - Type safety
- **Tailwind CSS** - Utility-first styling
- **Zustand** - Lightweight state management
- **Socket.IO Client** - Real-time communication
- **React Markdown** - Markdown rendering
- **date-fns** - Date formatting

### 7.2 Backend
- **Node.js** - Runtime
- **Express** - Web framework
- **Socket.IO** - WebSocket library
- **JWT** - Authentication tokens
- **bcrypt** - Password hashing
- **SQLite** (default) or **MongoDB** - Database
- **CORS** - Cross-origin support

## 8. Security Considerations

1. **Authentication**: JWT tokens with expiration
2. **Password**: bcrypt hashing (salt rounds: 10)
3. **CORS**: Configured for frontend origin
4. **Input Validation**: Validate all user inputs
5. **SQL Injection**: Use parameterized queries
6. **XSS**: Sanitize message content
7. **Rate Limiting**: Implement for API endpoints
8. **WebSocket Auth**: Verify token on connection

## 9. Development Phases

### Phase 1: Foundation
- Project setup (Next.js, Express, dependencies)
- Database schema and models
- Basic authentication (register/login)
- JWT implementation

### Phase 2: Core Features
- Channel creation and management
- Message sending (REST API)
- Basic UI components
- Sidebar navigation

### Phase 3: Real-time
- Socket.IO integration
- Real-time messaging
- Typing indicators
- Presence system

### Phase 4: Polish
- Markdown support
- Search functionality
- UI/UX improvements
- Error handling
- Loading states

### Phase 5: Advanced (Future)
- File uploads
- Message reactions
- Threads/replies
- Notifications
- Dark mode

## 10. Environment Variables

### Frontend (.env.local)
```
NEXT_PUBLIC_API_URL=http://localhost:3001
NEXT_PUBLIC_SOCKET_URL=http://localhost:3001
```

### Backend (.env)
```
PORT=3001
NODE_ENV=development
JWT_SECRET=your-secret-key
JWT_EXPIRES_IN=7d
DB_PATH=./database/omnichat.db (SQLite)
# OR
MONGODB_URI=mongodb://localhost:27017/omnichat
CORS_ORIGIN=http://localhost:3000
```

---

**Next Steps:**
1. Set up project structure
2. Initialize Next.js and Express projects
3. Configure dependencies
4. Implement database models
5. Build authentication system
6. Create API endpoints
7. Build frontend components
8. Integrate Socket.IO
9. Test and polish

