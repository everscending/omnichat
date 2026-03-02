# OmniChat - Quick Start Guide

## 🎯 Project Setup Complete!

The OmniChat project structure has been successfully initialized with:

### ✅ Frontend (Next.js)
- Next.js 16 with App Router
- TypeScript configured
- Tailwind CSS v4 ready
- All dependencies installed

### ✅ Backend (Node.js/Express)
- Express server with TypeScript
- Socket.IO configured
- SQLite database setup
- All dependencies installed

## 🚀 Getting Started

### 1. Set Up Environment Variables

**Backend:**
```bash
cd backend
cp .env.example .env
# Edit .env and set your JWT_SECRET (use a strong random string)
```

**Frontend:**
```bash
cd frontend
cp .env.local.example .env.local
# The defaults should work for local development
```

### 2. Start Development Servers

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev
```
Expected output:
```
🚀 Server running on http://localhost:3001
📡 Socket.IO server ready
✅ Database initialized successfully
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```
Expected output:
```
  ▲ Next.js 16.0.10
  - Local:        http://localhost:3000
```

### 3. Verify Setup

1. **Backend Health Check:**
   ```bash
   curl http://localhost:3001/health
   ```
   Should return: `{"status":"ok","timestamp":"..."}`

2. **Frontend:**
   Open http://localhost:3000 in your browser
   You should see the Next.js default page

## 📁 Project Structure Overview

```
omnichat/
├── frontend/              # Next.js application
│   ├── app/              # App Router pages
│   ├── components/       # React components
│   ├── hooks/            # Custom hooks
│   ├── lib/              # Utilities
│   ├── store/            # Zustand stores
│   └── types/            # TypeScript types
│
├── backend/              # Express API server
│   ├── src/
│   │   ├── config/      # Database, etc.
│   │   ├── routes/      # API routes
│   │   ├── controllers/ # Business logic
│   │   ├── models/      # Data models
│   │   ├── middleware/  # Express middleware
│   │   ├── socket/      # Socket.IO handlers
│   │   └── server.ts    # Entry point
│   └── database/        # SQLite database
│
└── shared/               # Shared types
```

## 🛠️ Available Scripts

### Frontend
- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm start` - Start production server
- `npm run lint` - Run ESLint

### Backend
- `npm run dev` - Start development server with hot reload
- `npm run build` - Compile TypeScript
- `npm start` - Start production server
- `npm run type-check` - Type check without building

## 📝 Next Implementation Steps

According to the planning document, the next steps are:

1. **Phase 1: Foundation**
   - Implement authentication (register/login)
   - Set up JWT middleware
   - Create user model and controllers

2. **Phase 2: Core Features**
   - Channel creation and management
   - Message sending (REST API)
   - Basic UI components
   - Sidebar navigation

3. **Phase 3: Real-time**
   - Socket.IO integration
   - Real-time messaging
   - Typing indicators
   - Presence system

See `PLANNING.md` for the complete roadmap.

## 🐛 Troubleshooting

### Backend won't start
- Check that port 3001 is not in use
- Verify `.env` file exists and has required variables
- Check database directory permissions

### Frontend won't start
- Check that port 3000 is not in use
- Verify `.env.local` file exists
- Clear `.next` folder and try again: `rm -rf .next`

### Database errors
- Ensure `backend/database/` directory exists
- Check file permissions for database file
- Delete `omnichat.db` to reset database

## 📚 Documentation

- `PLANNING.md` - Detailed project planning and architecture
- `SETUP.md` - Setup verification checklist
- `README.md` - Project overview

---

**Ready to build! 🚀**

