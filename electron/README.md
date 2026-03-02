# OmniChat Electron App

Desktop application for OmniChat built with Electron.

## Development

1. Make sure the frontend Next.js app is running:
   ```bash
   cd ../frontend
   npm run dev
   ```

2. In another terminal, run the Electron app:
   ```bash
   npm run dev
   ```

## Building

1. First, build the Next.js frontend:
   ```bash
   cd ../frontend
   npm run build
   ```

2. Then build the Electron app:
   ```bash
   npm run build
   ```

## Packaging

To create distributable packages:

- macOS: `npm run package:mac`
- Windows: `npm run package:win`
- Linux: `npm run package:linux`
- All platforms: `npm run package`

Packages will be created in the `release/` directory.

## Configuration

The app automatically detects whether it's running in development or production mode:
- **Development**: Connects to the Next.js dev server (http://localhost:3000)
- **Production**: Serves the built Next.js app from the `.next` directory

Make sure to set the `NODE_ENV` environment variable appropriately, or the app will default to development mode when not packaged.


