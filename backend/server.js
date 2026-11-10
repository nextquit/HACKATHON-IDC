const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const { notFound, errorHandler } = require('./middleware/errorMiddleware');

// Load env vars
dotenv.config();

// Connect to MongoDB
connectDB();

const app = express();
const server = http.createServer(app);

// Socket.io setup
const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    methods: ['GET', 'POST'],
  },
});

// Middleware
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173' }));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

// Routes
app.use('/api/users', require('./routes/userRoutes'));
app.use('/api/messages', require('./routes/messageRoutes'));

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Server is running 🚀' });
});

// Socket.io events
const onlineUsers = new Map();

io.on('connection', (socket) => {
  console.log(`🔌 Socket connected: ${socket.id}`);

  // User joins with their userId
  socket.on('user:join', (userId) => {
    onlineUsers.set(userId, socket.id);
    socket.userId = userId;
    io.emit('users:online', Array.from(onlineUsers.keys()));
    console.log(`👤 User ${userId} is online`);
  });

  // Join a chat room
  socket.on('room:join', (room) => {
    socket.join(room);
    console.log(`📌 Socket ${socket.id} joined room: ${room}`);
  });

  // Leave a room
  socket.on('room:leave', (room) => {
    socket.leave(room);
    console.log(`📌 Socket ${socket.id} left room: ${room}`);
  });

  // Send message to a room
  socket.on('message:send', (data) => {
    // data: { room, message }
    io.to(data.room).emit('message:receive', data.message);
  });

  // Typing indicator
  socket.on('typing:start', ({ room, userName }) => {
    socket.to(room).emit('typing:start', { userName });
  });

  socket.on('typing:stop', ({ room }) => {
    socket.to(room).emit('typing:stop');
  });

  // Disconnect
  socket.on('disconnect', () => {
    if (socket.userId) {
      onlineUsers.delete(socket.userId);
      io.emit('users:online', Array.from(onlineUsers.keys()));
      console.log(`❌ User ${socket.userId} went offline`);
    }
    console.log(`🔌 Socket disconnected: ${socket.id}`);
  });
});

// Error middleware
app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT} in ${process.env.NODE_ENV} mode`);
});
