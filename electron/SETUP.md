# Electron App Setup

## Installation

1. Navigate to the electron directory:
   ```bash
   cd electron
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

## Development

### Running the Electron App

1. **Start the Next.js frontend dev server** (in a separate terminal):
   ```bash
   cd ../frontend
   npm run dev
   ```
   This will start the Next.js server on `http://localhost:3000`

2. **Start the Electron app** (in another terminal):
   ```bash
   cd electron
   npm run dev
   ```

The Electron app will:
- Connect to the Next.js dev server at `http://localhost:3000`
- Open DevTools automatically in development mode
- Auto-reload when the Next.js server restarts

## Building

1. **Build the TypeScript code**:
   ```bash
   npm run build
   ```

2. **Run the built app**:
   ```bash
   npm start
   ```

## Packaging

To create distributable packages for different platforms:

- **macOS**: `npm run package:mac`
- **Windows**: `npm run package:win`
- **Linux**: `npm run package:linux`
- **All platforms**: `npm run package`

Packages will be created in the `release/` directory.

## Configuration

The Electron app automatically detects the environment:
- **Development** (`NODE_ENV=development` or not packaged): Connects to Next.js dev server
- **Production** (packaged app): Connects to Next.js production server (assumes it's running)

### Environment Variables

- `NODE_ENV`: Set to `development` for dev mode, `production` for production
- `PORT`: Port number for the Next.js server (default: 3000)

## Architecture

The Electron app:
- Uses the main process (`src/main.ts`) to create and manage the browser window
- Loads the React/Next.js frontend from `/frontend`
- Uses a preload script (`preload.js`) for secure communication between Electron and the renderer
- Implements security best practices (context isolation, no node integration in renderer)

## Notes

- The Electron app expects the Next.js frontend to be running on a server (either dev or production)
- For a fully standalone app, you would need to bundle Next.js or use a different approach
- The current setup is ideal for development and production deployments where the frontend runs as a server


