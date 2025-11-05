# InterVue - Live Interview Platform

A modern Next.js web application for conducting live video interviews with real-time chat, collaborative whiteboard, code editor, and test management functionality.

## Features

- 🎥 **HD Video Calls** - High-quality video calling with WebRTC
- 💬 **Real-time Chat** - Instant messaging during interviews
- 👥 **Multi-participant Support** - Multiple interviewers can join sessions
- 🎛️ **Audio/Video Controls** - Toggle microphone and camera on/off
- 🎨 **Collaborative Whiteboard** - Real-time drawing and collaboration
- 💻 **Collaborative Code Editor** - Monaco editor with real-time sync
- 📝 **Test Management** - Create and manage MCQ and written assessments
- 🔐 **Authentication** - User authentication with MongoDB
- 📊 **Dashboard** - Manage and view all your interviews and tests
- 🌙 **Dark Mode Support** - Automatic dark mode based on system preferences

## Getting Started

### Prerequisites

- Node.js 18+ installed
- MongoDB database (local or MongoDB Atlas)
- npm or yarn package manager

### Installation

1. Clone the repository or navigate to the project directory:
```bash
cd intervue
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env.local` file in the root directory:
```bash
# MongoDB Connection
MONGODB_URI=mongodb://localhost:27017/intervue
# Or for MongoDB Atlas:
# MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/intervue

# JWT Secret for authentication
JWT_SECRET=your-secret-key-change-this-in-production
NEXTAUTH_SECRET=your-nextauth-secret-change-this-in-production
NEXTAUTH_URL=http://localhost:3000

# Node Environment
NODE_ENV=development
```

4. Run the development server:
```bash
npm run dev
```

5. Open [http://localhost:3000](http://localhost:3000) in your browser

## Database Setup

### MongoDB Connection

1. **Local MongoDB**: 
   - Install MongoDB locally
   - Use: `MONGODB_URI=mongodb://localhost:27017/intervue`

2. **MongoDB Atlas** (Cloud):
   - Create a free account at [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
   - Create a cluster and get your connection string
   - Use: `MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/intervue`

## Database Models

- **User** - User authentication and profiles (employers/candidates)
- **Test** - Assessment tests with MCQ and written questions
- **Submission** - Test submissions and results
- **Interview** - Interview sessions and participants
- **Room** - Real-time room data (messages, whiteboard, code editor state)

## API Routes

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user

### Tests
- `GET /api/tests` - Get all tests (for authenticated user)
- `POST /api/tests` - Create new test
- `GET /api/tests/[id]` - Get test by ID
- `PUT /api/tests/[id]` - Update test
- `DELETE /api/tests/[id]` - Delete test
- `GET /api/tests/link/[linkId]` - Get test by permission link (public)

### Submissions
- `GET /api/submissions?testId=xxx` - Get submissions for a test
- `POST /api/submissions` - Submit a test

### Interviews
- `GET /api/interviews` - Get all interviews
- `POST /api/interviews` - Create interview
- `GET /api/interviews/[roomId]` - Get interview by room ID
- `PUT /api/interviews/[roomId]` - Update interview

### Rooms
- `GET /api/rooms/[roomId]` - Get room data
- `PUT /api/rooms/[roomId]` - Update room data

## Usage

### Authentication

1. **Register**: Navigate to `/auth/register` to create an account
2. **Login**: Navigate to `/auth/login` to sign in
3. Choose role: **Employer** (create tests/interviews) or **Candidate** (take tests/join interviews)

### Creating Tests

1. Login as an employer
2. Go to `/tests` → Click "Create Test"
3. Fill in test details and add questions (MCQ or Written)
4. Save test → Get permission link automatically
5. Share the link with candidates

### Taking Tests

1. Receive permission link from employer
2. Visit `/tests/take/[linkId]`
3. Enter name and email
4. Take test within time limit
5. Submit answers

### Conducting Interviews

1. Click "Create Interview" or "Join Interview"
2. Share room ID with participants
3. Use whiteboard, code editor, or chat during the interview
4. All participants can collaborate in real-time

## Project Structure

```
intervue/
├── app/
│   ├── api/              # API routes
│   │   ├── auth/         # Authentication endpoints
│   │   ├── tests/        # Test CRUD operations
│   │   ├── submissions/  # Test submissions
│   │   ├── interviews/   # Interview management
│   │   └── rooms/        # Room data
│   ├── auth/             # Authentication pages
│   ├── dashboard/        # Dashboard page
│   ├── interview/        # Interview pages
│   ├── tests/            # Test management pages
│   └── page.tsx          # Landing page
├── components/
│   ├── VideoPlayer.tsx
│   ├── VideoControls.tsx
│   ├── ChatPanel.tsx
│   ├── CollaborativeWhiteboard.tsx
│   └── CollaborativeCodeEditor.tsx
├── models/               # MongoDB models
│   ├── User.ts
│   ├── Test.ts
│   ├── Submission.ts
│   ├── Interview.ts
│   └── Room.ts
├── lib/
│   ├── mongodb.ts        # MongoDB connection
│   ├── auth.ts           # JWT utilities
│   ├── api.ts            # API client
│   ├── authStore.ts      # Auth state management
│   ├── store.ts          # Interview state
│   └── testStore.ts      # Test state (legacy, use API)
└── server.js             # Custom server with Socket.io
```

## Technologies Used

- **Next.js 16** - React framework with App Router
- **TypeScript** - Type-safe development
- **MongoDB + Mongoose** - Database and ODM
- **Socket.io** - Real-time bidirectional communication
- **WebRTC** - Browser-based video/audio communication
- **JWT** - JSON Web Tokens for authentication
- **bcryptjs** - Password hashing
- **Tailwind CSS** - Utility-first styling
- **Zustand** - State management
- **Monaco Editor** - Code editor
- **React Sketch Canvas** - Whiteboard functionality

## Environment Variables

Create a `.env.local` file with:

```env
MONGODB_URI=your-mongodb-connection-string
JWT_SECRET=your-jwt-secret-key
NEXTAUTH_SECRET=your-nextauth-secret
NEXTAUTH_URL=http://localhost:3000
NODE_ENV=development
```

## Development

### Build for Production

```bash
npm run build
npm start
```

### Database Models

All data is stored in MongoDB:
- Users are authenticated with JWT tokens
- Tests are associated with user accounts
- Submissions track candidate responses
- Interviews track session data
- Rooms store real-time collaboration data

## Notes

- **Authentication**: All API routes (except public test links) require JWT authentication
- **Socket.io**: Runs on the same server as Next.js for real-time features
- **Database**: MongoDB connection is established on first API request
- **State Management**: Uses Zustand for client-side state, MongoDB for persistence

## License

MIT
