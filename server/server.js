const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const http = require('http');
const { Server } = require('socket.io');
require('dotenv').config();

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
    cors: { origin: '*' }
});

app.set('io', io);

io.on('connection', (socket) => {
    console.log('🔌 Client connected:', socket.id);

    socket.on('join-team', (teamId) => {
        socket.join(`team:${teamId}`);
        console.log(`   → Joined room team:${teamId}`);
    });

    socket.on('disconnect', () => {
        console.log('❌ Client disconnected:', socket.id);
    });
});

app.use(cors());
app.use(express.json());

const authRoutes = require('./routes/auth');
const teamRoutes = require('./routes/teams');
const checkinRoutes = require('./routes/checkins');
const kudosRoutes = require('./routes/kudos');
const insightsRoutes = require('./routes/insights');

app.use('/api/auth', authRoutes);
app.use('/api/teams', teamRoutes);
app.use('/api/checkins', checkinRoutes);
app.use('/api/kudos', kudosRoutes);
app.use('/api/insights', insightsRoutes);

app.get('/', (req, res) => {
    res.json({ status: 'ok', message: 'TeamPulse API is running!' });
});

const PORT = process.env.PORT || 3000;
mongoose.connect(process.env.MONGODB_URI)
    .then(() => {
        console.log('✅ Connected to MongoDB');
        server.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
    })
    .catch((err) => {
        console.error('❌ MongoDB connection error:', err.message);
        process.exit(1);
    });
