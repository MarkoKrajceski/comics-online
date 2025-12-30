# Digital Comics Platform

A Marvel Rivals-inspired digital comics platform built with Next.js 16.1, featuring comic creation tools and an immersive reading experience.

## Features

- **Marvel Rivals Aesthetic**: Dark mode interface with neon glows, skewed grids, and high-energy animations
- **Comic Creation**: Drag-and-drop editor with template-based layouts and clip-path panels
- **Immersive Reading**: Realistic page-flip animations with optimized performance
- **Firebase Backend**: Authentication, Firestore database, and Cloud Storage integration

## Tech Stack

- **Frontend**: Next.js 16.1 with App Router and React Compiler
- **Styling**: Tailwind CSS with custom Marvel Rivals color palette
- **Animations**: Framer Motion with View Transition API
- **Backend**: Firebase (Auth, Firestore, Storage, Cloud Functions)
- **State Management**: Zustand for editor state
- **Page Flip**: react-pageflip for realistic book physics

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn
- Firebase CLI (for emulators)

### Installation

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```

3. Set up environment variables:
   ```bash
   cp .env.local.example .env.local
   # Edit .env.local with your Firebase configuration
   ```

### Development

1. Start Firebase emulators:
   ```bash
   npm run emulators
   ```

2. In another terminal, start the development server:
   ```bash
   npm run dev
   ```

3. Open [http://localhost:3000](http://localhost:3000) in your browser

### Available Scripts

- `npm run dev` - Start development server with Turbopack
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run type-check` - Run TypeScript type checking
- `npm run emulators` - Start Firebase emulators
- `npm run emulators:export` - Export emulator data
- `npm run emulators:import` - Import emulator data

## Project Structure

```
src/
├── app/                 # Next.js App Router pages
├── components/          # React components
├── lib/                 # Utility libraries (Firebase config, etc.)
├── hooks/               # Custom React hooks
├── types/               # TypeScript type definitions
└── utils/               # Utility functions
```

## Firebase Setup

The project uses Firebase emulators for local development. The emulators provide:

- **Authentication**: Port 9099
- **Firestore**: Port 8080  
- **Storage**: Port 9199
- **Emulator UI**: Port 4000

## Contributing

1. Follow the existing code style and conventions
2. Run type checking before committing: `npm run type-check`
3. Ensure all builds pass: `npm run build`

## License

This project is for educational and demonstration purposes.