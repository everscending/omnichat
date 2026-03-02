# OmniChat

A real-time Slack-like communication platform built with Next.js, TypeScript, Tailwind CSS, Node.js, Express, and Socket.IO.

## 🚀 Features

- **User Authentication**: Secure login/signup with JWT
- **Real-time Messaging**: Instant message delivery via WebSockets
- **Channels**: Public and private channels with member management
- **Direct Messages**: One-on-one conversations
- **Presence System**: Online/offline status indicators
- **Typing Indicators**: See when users are typing
- **Markdown Support**: Rich text formatting in messages
- **Search**: Filter channels and messages

## 📁 Project Structure

```
omnichat/
├── frontend/          # Next.js App Router application
├── backend/           # Node.js/Express API server
├── shared/            # Shared types and utilities
└── PLANNING.md        # Detailed project planning document
```

## 🛠️ Technology Stack

### Frontend
- **Next.js 16** (App Router)
- **TypeScript**
- **Tailwind CSS**
- **Zustand** (State Management)
- **Socket.IO Client** (Real-time)
- **React Markdown** (Message formatting)

### Backend
- **Node.js**
- **Express**
- **Socket.IO** (WebSockets)
- **SQLite** (Database)
- **JWT** (Authentication)
- **bcrypt** (Password hashing)

## 🏃 Getting Started

### Prerequisites

- Node.js 18+ and npm
- Git

### Installation

1. **Clone the repository** (if applicable)
   ```bash
   git clone <repository-url>
   cd omnichat
   ```

2. **Install Frontend Dependencies**
   ```bash
   cd frontend
   npm install
   ```

3. **Install Backend Dependencies**
   ```bash
   cd ../backend
   npm install
   ```

4. **Set Up Environment Variables**

   Backend (create `backend/.env`):
   ```bash
   cp backend/.env.example backend/.env
   # Edit backend/.env with your configuration
   ```

   Frontend (create `frontend/.env.local`):
   ```bash
   cp frontend/.env.local.example frontend/.env.local
   # Edit frontend/.env.local with your configuration
   ```

### Running the Application

1. **Start the Backend Server**
   ```bash
   cd backend
   npm run dev
   ```
   Server will run on `http://localhost:3001`

2. **Start the Frontend Development Server**
   ```bash
   cd frontend
   npm run dev
   ```
   Application will run on `http://localhost:3000`

3. **Open your browser**
   Navigate to `http://localhost:3000`

## 📝 Development

### Backend Scripts
- `npm run dev` - Start development server with hot reload
- `npm run build` - Build for production
- `npm start` - Start production server
- `npm run type-check` - Type check without building

### Frontend Scripts
- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm start` - Start production server
- `npm run lint` - Run ESLint

## 🔐 Environment Variables

### Backend (.env)
- `PORT` - Server port (default: 3001)
- `NODE_ENV` - Environment (development/production)
- `JWT_SECRET` - Secret key for JWT tokens
- `JWT_EXPIRES_IN` - JWT expiration time
- `DB_PATH` - SQLite database path
- `CORS_ORIGIN` - Allowed CORS origin

### Frontend (.env.local)
- `NEXT_PUBLIC_API_URL` - Backend API URL
- `NEXT_PUBLIC_SOCKET_URL` - WebSocket server URL

## 📚 API Documentation

See `PLANNING.md` for detailed API endpoints and WebSocket events.

## 🤝 Contributing

1. Create a feature branch
2. Make your changes
3. Test thoroughly
4. Submit a pull request

## 📄 License

ISC

## 🎯 Roadmap

- [x] Project planning and structure
- [ ] Authentication system
- [ ] Channel management
- [ ] Real-time messaging
- [ ] Direct messages
- [ ] Presence system
- [ ] Search functionality
- [ ] File uploads
- [ ] Message reactions
- [ ] Dark mode

---

Built with ❤️ using modern web technologies

