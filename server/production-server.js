import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import { fileURLToPath } from 'url';
import { dirname, join, resolve, path } from 'path';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
const httpServer = createServer(app);

const PORT = process.env.PORT || 3001;
const NODE_ENV = process.env.NODE_ENV || 'development';

// =============================================================================
// STATIC FILE SERVING FOR FRONTEND
// =============================================================================
// Serve static files from the Vite build output (dist folder)
const distPath = resolve(__dirname, '../dist');
app.use(express.static(distPath, {
  maxAge: '1d',
  etag: false,
}));

// =============================================================================
// CORS CONFIGURATION
// =============================================================================
// Get allowed CORS origins
const getAllowedOrigins = () => {
  const origins = [
    'http://localhost:5173',
    'http://localhost:3000',
    'http://localhost:3001',
  ];

  // Add production frontend URL if available
  if (process.env.FRONTEND_URL) {
    origins.push(process.env.FRONTEND_URL);
  }

  // Allow all origins in development
  if (NODE_ENV === 'development') {
    origins.push('*');
  }

  return origins;
};

const io = new Server(httpServer, {
  cors: {
    origin: getAllowedOrigins(),
    methods: ['GET', 'POST'],
    credentials: true,
  },
  transports: ['websocket', 'polling'],
});

interface User {
  id: string;
  socketId: string;
  name: string;
  position: [number, number, number];
  rotation: [number, number, number];
  isSpeaking: boolean;
  color: string;
}

const rooms = new Map<string, Map<string, User>>();

const generateColor = (): string => {
  const colors = [
    '#00d4ff', '#ff6b6b', '#4ecdc4', '#ffe66d',
    '#95e1d3', '#f38181', '#aa96da', '#fcbad3',
    '#a8d8ea', '#ff9a9e', '#a18cd1', '#fbc2eb',
  ];
  return colors[Math.floor(Math.random() * colors.length)];
};

const getRandomPosition = (): [number, number, number] => {
  const angle = Math.random() * Math.PI * 2;
  const radius = 2 + Math.random() * 2;
  return [Math.cos(angle) * radius, 0, Math.sin(angle) * radius];
};

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: NODE_ENV,
  });
});

app.get('/', (req, res) => {
  res.json({
    name: 'QuestConnect VR Server',
    version: '1.0.0',
    status: 'running',
    endpoints: {
      health: '/health',
      websocket: 'ws://localhost:' + PORT,
    },
  });
});

io.on('connection', (socket) => {
  console.log(`Bruger forbundet: ${socket.id} (${NODE_ENV})`);

  let currentRoom: string | null = null;
  let currentUser: User | null = null;

  socket.on('join-room', ({ roomId, userName }) => {
    if (!roomId || !userName) {
      socket.emit('error', { message: 'Ugyldigt rum-ID eller brugernavn' });
      return;
    }

    console.log(`${userName} forsøger at tilslutte til rum: ${roomId}`);

    socket.join(roomId);

    if (!rooms.has(roomId)) {
      rooms.set(roomId, new Map());
    }

    const roomUsers = rooms.get(roomId)!;

    const user: User = {
      id: socket.id,
      socketId: socket.id,
      name: userName.slice(0, 20),
      position: getRandomPosition(),
      rotation: [0, 0, 0],
      isSpeaking: false,
      color: generateColor(),
    };

    roomUsers.set(socket.id, user);
    currentRoom = roomId;
    currentUser = user;

    socket.emit('room-joined', {
      users: Array.from(roomUsers.values()),
      user,
    });

    socket.to(roomId).emit('user-joined', user);

    console.log(`Bruger ${userName} tilsluttet til rum ${roomId}. I alt: ${roomUsers.size} brugere`);
  });

  socket.on('move', ({ position, rotation }) => {
    if (currentRoom && currentUser && position && rotation) {
      currentUser.position = position;
      currentUser.rotation = rotation;

      socket.to(currentRoom).emit('user-moved', {
        userId: socket.id,
        position,
        rotation,
      });
    }
  });

  socket.on('speaking', ({ isSpeaking }) => {
    if (currentRoom && currentUser) {
      currentUser.isSpeaking = isSpeaking;

      socket.to(currentRoom).emit('user-speaking', {
        userId: socket.id,
        isSpeaking,
      });
    }
  });

  socket.on('chat-message', ({ text }) => {
    if (currentRoom && currentUser && text) {
      const message = {
        id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
        userId: socket.id,
        userName: currentUser.name,
        text: text.slice(0, 500),
        timestamp: Date.now(),
      };

      io.to(currentRoom).emit('chat-message', message);
    }
  });

  socket.on('disconnect', () => {
    console.log(`Bruger afbrudt: ${socket.id}`);

    if (currentRoom) {
      const roomUsers = rooms.get(currentRoom);
      if (roomUsers) {
        roomUsers.delete(socket.id);
        socket.to(currentRoom).emit('user-left', socket.id);

        if (roomUsers.size === 0) {
          rooms.delete(currentRoom);
          console.log(`Rum ${currentRoom} slettet (tomt)`);
        }
      }
    }
  });

  socket.on('error', (error) => {
    console.error('Socket-fejl:', error);
    socket.emit('error', { message: 'Der opstod en fejl' });
  });
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM modtaget. Lukker server...');
  io.close(() => {
    console.log('Socket.io lukket');
    httpServer.close(() => {
      console.log('HTTP server lukket');
      process.exit(0);
    });
  });
});

httpServer.listen(PORT, () => {
  console.log(`
╔════════════════════════════════════════════════════════════╗
║                                                            ║
║   🚀 QuestConnect VR Server                                ║
║                                                            ║
║   Server kører på port: ${PORT}                             ║
║   Environment: ${NODE_ENV.padEnd(27)}║
║   Frontend:   ${`http://localhost:${PORT}`.padEnd(27)}║
║   WebSocket:  ${`ws://localhost:${PORT}`.padEnd(27)}║
║   Health:     ${`http://localhost:${PORT}/health`.padEnd(27)}║
║                                                            ║
╚════════════════════════════════════════════════════════════╝
  `);
});

// =============================================================================
// CLIENT-SIDE ROUTING FALLBACK
// =============================================================================
// This must be the LAST route handler
// Serves index.html for any route that doesn't match an API endpoint
// This enables React Router to handle client-side routing
app.get('*', (req, res, next) => {
  // Don't interfere with API endpoints or existing routes
  if (req.path.startsWith('/health') ||
      req.path.startsWith('/socket.io') ||
      req.path.startsWith('/api')) {
    return next();
  }

  // Serve index.html for all other routes (SPA behavior)
  res.sendFile(join(distPath, 'index.html'), (err) => {
    if (err) {
      console.error('Fejl ved servering af index.html:', err);
      res.status(500).send('Server fejl');
    }
  });
});
