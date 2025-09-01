// server/server.js
require('dotenv').config();
const http = require('http');
const express = require('express');
const { Server } = require('socket.io');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const connectDB = require('./db');

// Import models and routes
const Message = require('./models/Message');
const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/users');
const friendRoutes = require('./routes/friends');
const messageRoutes = require('./routes/messages');

// --- Initial Setup ---
connectDB();
const app = express();
const server = http.createServer(app);

// --- Middleware ---
app.use(cors({ origin: 'http://localhost:3000', credentials: true }));
app.use(cookieParser());
app.use(express.json());

// --- API Routes ---
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/friends', friendRoutes);
app.use('/api/messages', messageRoutes);

// --- Socket.IO Server ---
const io = new Server(server, {
    cors: {
        origin: "http://localhost:3000",
        credentials: true
    }
});

const userSockets = new Map(); // Maps userId to socket.id

io.on('connection', (socket) => {
    console.log('Client connected:', socket.id);
    
    // When a user authenticates
    socket.on('authenticate', (userId) => {
        userSockets.set(userId, socket.id);
        socket.userId = userId;
        console.log(`User ${userId} authenticated with socket ${socket.id}`);
    });
    
    // When a user sends a private message
    socket.on('send_message', async (data) => {
        const { senderId, receiverId, content } = data;
        
        try {
            // Save the message to the database
            const newMessage = new Message({ 
                sender: senderId, 
                receiver: receiverId, 
                content 
            });
            const savedMessage = await newMessage.save();
            
            // Populate sender and receiver info
            await savedMessage.populate('sender', 'username fullName');
            await savedMessage.populate('receiver', 'username fullName');
            
            // Send to sender (confirmation)
            socket.emit('message_sent', savedMessage);
            
            // Send to receiver if they're online
            const receiverSocketId = userSockets.get(receiverId);
            if (receiverSocketId) {
                io.to(receiverSocketId).emit('new_message', savedMessage);
            }
        } catch (error) {
            console.error('Error sending message:', error);
            socket.emit('message_error', { error: 'Failed to send message' });
        }
    });
    
    // Handle typing indicators
    socket.on('typing', (data) => {
        const { receiverId } = data;
        const receiverSocketId = userSockets.get(receiverId);
        if (receiverSocketId) {
            io.to(receiverSocketId).emit('user_typing', { userId: socket.userId });
        }
    });
    
    socket.on('stop_typing', (data) => {
        const { receiverId } = data;
        const receiverSocketId = userSockets.get(receiverId);
        if (receiverSocketId) {
            io.to(receiverSocketId).emit('user_stopped_typing', { userId: socket.userId });
        }
    });
    
    socket.on('disconnect', () => {
        console.log('Client disconnected:', socket.id);
        if (socket.userId) {
            userSockets.delete(socket.userId);
        }
    });
});

// --- Start Server ---
const PORT = process.env.PORT || 5000;
server.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));