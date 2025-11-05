// Load environment variables
require('dotenv').config({ path: '.env.local' });

const { createServer } = require('http');
const { parse } = require('url');
const next = require('next');
const { Server } = require('socket.io');

const dev = process.env.NODE_ENV !== 'production';
const hostname = 'localhost';
const port = process.env.PORT || 3000;

const app = next({ dev, hostname, port });
const handle = app.getRequestHandler();

app.prepare().then(() => {
  const httpServer = createServer(async (req, res) => {
    try {
      const parsedUrl = parse(req.url, true);
      await handle(req, res, parsedUrl);
    } catch (err) {
      console.error('Error occurred handling', req.url, err);
      res.statusCode = 500;
      res.end('internal server error');
    }
  });

  const io = new Server(httpServer, {
    cors: {
      origin: '*',
      methods: ['GET', 'POST'],
    },
  });

  // Store active rooms and participants
  const rooms = new Map(); // roomId -> Set of socketIds
  const socketToRoom = new Map(); // socketId -> roomId
  const socketToUser = new Map(); // socketId -> {name, id}
  const codeEditorState = new Map(); // roomId -> { code, language }

  io.on('connection', (socket) => {
    console.log('User connected:', socket.id);

    // Create or join room
    socket.on('create-room', ({ roomId, userName, userId }) => {
      socket.join(roomId);
      
      if (!rooms.has(roomId)) {
        rooms.set(roomId, new Set());
      }
      
      rooms.get(roomId).add(socket.id);
      socketToRoom.set(socket.id, roomId);
      socketToUser.set(socket.id, { name: userName, id: userId });

      // Notify room creator
      socket.emit('room-created', { roomId, participants: Array.from(rooms.get(roomId)).map(id => socketToUser.get(id)) });

      // Notify others in the room
      socket.to(roomId).emit('user-joined', {
        userId,
        userName,
        socketId: socket.id,
      });

      // Send list of existing participants to the new user
      const participants = Array.from(rooms.get(roomId))
        .filter(id => id !== socket.id)
        .map(id => ({ socketId: id, ...socketToUser.get(id) }));
      
      if (participants.length > 0) {
        socket.emit('room-participants', { participants });
      }
    });

    socket.on('join-room', ({ roomId, userName, userId }) => {
      // Auto-create room if it doesn't exist (first person to join creates it)
      if (!rooms.has(roomId)) {
        console.log('Creating new room:', roomId);
        rooms.set(roomId, new Set());
      }

      socket.join(roomId);
      rooms.get(roomId).add(socket.id);
      socketToRoom.set(socket.id, roomId);
      socketToUser.set(socket.id, { name: userName, id: userId });

      console.log(`User ${userName} joined room ${roomId}. Total participants: ${rooms.get(roomId).size}`);

      // Notify others in the room
      socket.to(roomId).emit('user-joined', {
        userId,
        userName,
        socketId: socket.id,
      });

      // Send list of existing participants to the new user
      const participants = Array.from(rooms.get(roomId))
        .filter(id => id !== socket.id)
        .map(id => ({ socketId: id, ...socketToUser.get(id) }));
      
      socket.emit('room-participants', { participants });
      socket.emit('room-joined', { roomId });
    });

    // WebRTC signaling
    socket.on('offer', ({ roomId, offer, targetSocketId }) => {
      socket.to(targetSocketId).emit('offer', {
        offer,
        socketId: socket.id,
      });
    });

    socket.on('answer', ({ roomId, answer, targetSocketId }) => {
      socket.to(targetSocketId).emit('answer', {
        answer,
        socketId: socket.id,
      });
    });

    socket.on('ice-candidate', ({ roomId, candidate, targetSocketId }) => {
      socket.to(targetSocketId).emit('ice-candidate', {
        candidate,
        socketId: socket.id,
      });
    });

    // Chat messages
    socket.on('chat-message', ({ roomId, message, userName, userId }) => {
      io.to(roomId).emit('chat-message', {
        id: Date.now().toString(),
        sender: userName,
        content: message,
        timestamp: new Date(),
        userId,
      });
    });

    // Whiteboard events
    socket.on('whiteboard-draw', ({ roomId, paths }) => {
      socket.to(roomId).emit('whiteboard-draw', paths);
    });

    socket.on('whiteboard-clear', ({ roomId }) => {
      io.to(roomId).emit('whiteboard-clear');
    });

    // Code editor events
    socket.on('code-editor-change', ({ roomId, code, userId }) => {
      // Store the latest code state
      if (!codeEditorState.has(roomId)) {
        codeEditorState.set(roomId, { code: '', language: 'javascript' });
      }
      const state = codeEditorState.get(roomId);
      state.code = code;

      // Broadcast to other users in the room
      socket.to(roomId).emit('code-editor-change', { code, userId });
    });

    socket.on('code-editor-language', ({ roomId, language, userId }) => {
      // Store the language state
      if (!codeEditorState.has(roomId)) {
        codeEditorState.set(roomId, { code: '', language: 'javascript' });
      }
      const state = codeEditorState.get(roomId);
      state.language = language;

      // Broadcast to other users in the room
      socket.to(roomId).emit('code-editor-language', { language, userId });
    });

    socket.on('code-editor-sync', ({ roomId }) => {
      // Send current state to the requesting user
      const state = codeEditorState.get(roomId);
      if (state) {
        socket.emit('code-editor-sync', {
          code: state.code,
          language: state.language,
          userId: socket.id,
        });
      }
    });

    // Clean up code editor state when room is empty
    socket.on('leave-room', ({ roomId }) => {
      socket.leave(roomId);
      rooms.get(roomId)?.delete(socket.id);
      socketToRoom.delete(socket.id);
      
      if (rooms.get(roomId)?.size === 0) {
        rooms.delete(roomId);
        codeEditorState.delete(roomId);
      } else {
        socket.to(roomId).emit('user-left', {
          socketId: socket.id,
          userName: socketToUser.get(socket.id)?.name,
        });
      }
    });

    // Handle disconnection
    socket.on('disconnect', () => {
      const roomId = socketToRoom.get(socket.id);
      
      if (roomId) {
        rooms.get(roomId)?.delete(socket.id);
        
        // If room is empty, remove it and clean up code editor state
        if (rooms.get(roomId)?.size === 0) {
          rooms.delete(roomId);
          codeEditorState.delete(roomId);
        } else {
          // Notify others in the room
          socket.to(roomId).emit('user-left', {
            socketId: socket.id,
            userName: socketToUser.get(socket.id)?.name,
          });
        }
        
        socketToRoom.delete(socket.id);
      }
      
      socketToUser.delete(socket.id);
      console.log('User disconnected:', socket.id);
    });
  });

  httpServer
    .once('error', (err) => {
      console.error(err);
      process.exit(1);
    })
    .listen(port, () => {
      console.log(`> Ready on http://${hostname}:${port}`);
    });
});

