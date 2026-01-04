import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST'],
  },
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
    '#a8d8ea', '#aa96da', '#ff9a9e', '#a18cd1',
  ];
  return colors[Math.floor(Math.random() * colors.length)];
};

const getRandomPosition = (): [number, number, number] => {
  const angle = Math.random() * Math.PI * 2;
  const radius = 2 + Math.random() * 2;
  return [Math.cos(angle) * radius, 0, Math.sin(angle) * radius];
};

app.use(express.static(join(__dirname, '../dist')));

app.get('*', (req, res) => {
  res.sendFile(join(__dirname, '../dist/index.html'));
});

io.on('connection', (socket) => {
  console.log(`Bruger forbundet: ${socket.id}`);

  let currentRoom: string | null = null;
  let currentUser: User | null = null;

  socket.on('join-room', ({ roomId, userName }) => {
    console.log(`${userName} forsøger at tilslutte til rum: ${roomId}`);

    socket.join(roomId);

    if (!rooms.has(roomId)) {
      rooms.set(roomId, new Map());
    }

    const roomUsers = rooms.get(roomId)!;

    const user: User = {
      id: socket.id,
      socketId: socket.id,
      name: userName,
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

    console.log(`Bruger ${userName} tilsluttet til rum ${roomId}. I alt: ${roomUsers.size}`);
  });

  socket.on('move', ({ position, rotation }) => {
    if (currentRoom && currentUser) {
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
    if (currentRoom && currentUser) {
      const message = {
        id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
        userId: socket.id,
        userName: currentUser.name,
        text,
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

const PORT = process.env.PORT || 3000;

httpServer.listen(PORT, () => {
  console.log(`🚀 QuestConnect VR Server kører på port ${PORT}`);
  console.log(`📡 WebSocket server klar til forbindelser`);
  console.log(`🌐 Frontend tilgængelig på http://localhost:${PORT}`);
});
