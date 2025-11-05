# MongoDB & Authentication Setup Guide

## Environment Variables Setup

1. Create a `.env.local` file in the root directory:

```env
# MongoDB Connection
# For local MongoDB:
MONGODB_URI=mongodb://localhost:27017/intervue

# For MongoDB Atlas (cloud):
# MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/intervue?retryWrites=true&w=majority

# JWT Secret (change this to a secure random string in production)
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production

# NextAuth (optional, if using NextAuth)
NEXTAUTH_SECRET=your-nextauth-secret-key
NEXTAUTH_URL=http://localhost:3000

# Node Environment
NODE_ENV=development
```

## MongoDB Setup Options

### Option 1: Local MongoDB

1. Install MongoDB locally from [mongodb.com](https://www.mongodb.com/try/download/community)
2. Start MongoDB service
3. Use: `MONGODB_URI=mongodb://localhost:27017/intervue`

### Option 2: MongoDB Atlas (Cloud - Recommended)

1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Sign up for a free account
3. Create a new cluster (free tier available)
4. Create a database user (username/password)
5. Whitelist your IP address (or use 0.0.0.0/0 for development)
6. Get your connection string:
   - Click "Connect" on your cluster
   - Choose "Connect your application"
   - Copy the connection string
   - Replace `<password>` with your database user password
   - Use format: `mongodb+srv://username:password@cluster.mongodb.net/intervue`

## Database Models

The following collections are automatically created when you use the API:

- **users** - User accounts and authentication
- **tests** - Assessment tests
- **submissions** - Test submissions and results
- **interviews** - Interview sessions
- **rooms** - Real-time room data

## Authentication Flow

1. **Register**: `/auth/register` → Creates user account → Returns JWT token
2. **Login**: `/auth/login` → Validates credentials → Returns JWT token
3. **API Calls**: Include token in `Authorization: Bearer <token>` header
4. **Session**: Token stored in localStorage, validated on each API call

## Getting Started

1. Add your MongoDB URI to `.env.local`
2. Start the server: `npm run dev`
3. Register a new account at `/auth/register`
4. Login at `/auth/login`
5. Start using the platform!

## API Endpoints

All API endpoints (except public test links) require authentication:

```
Authorization: Bearer <your-jwt-token>
```

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user

### Tests (Requires Auth)
- `GET /api/tests` - Get all tests
- `POST /api/tests` - Create test
- `GET /api/tests/[id]` - Get test details
- `PUT /api/tests/[id]` - Update test
- `DELETE /api/tests/[id]` - Delete test

### Public Test Access
- `GET /api/tests/link/[linkId]` - Get test by permission link (no auth)

### Submissions
- `GET /api/submissions?testId=xxx` - Get submissions (test owner only)
- `POST /api/submissions` - Submit test (public)

### Interviews
- `GET /api/interviews` - Get interviews
- `POST /api/interviews` - Create interview
- `GET /api/interviews/[roomId]` - Get interview details
- `PUT /api/interviews/[roomId]` - Update interview

