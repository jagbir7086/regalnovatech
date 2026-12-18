const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

const allowedOrigins = process.env.CLIENT_URL
    ? process.env.CLIENT_URL.split(',').map((origin) => origin.trim()).filter(Boolean)
    : null;

app.use(
    cors(
        allowedOrigins && allowedOrigins.length > 0
            ? {
                  origin: (origin, callback) => {
                      if (!origin || allowedOrigins.includes(origin)) {
                          callback(null, true);
                      } else {
                          callback(new Error('Not allowed by CORS'));
                      }
                  },
              }
            : undefined
    )
);
app.use(express.json({ limit: '1mb' }));

const authRoutes = require('./routes/auth');
const contactRoutes = require('./routes/contact');

app.get('/', (req, res) => {
    res.send('RegalNovaTech API is running');
});

app.get('/api/health', (req, res) => {
    res.json({
        status: 'ok',
        db: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
    });
});

// Return clear 503 if DB isn't connected for database-backed routes
app.use(['/api/auth', '/api/contact'], (req, res, next) => {
    if (mongoose.connection.readyState !== 1) {
        return res.status(503).json({
            msg: 'Database is currently unavailable. Please try again in a moment.',
        });
    }
    next();
});

app.use('/api/auth', authRoutes);
app.use('/api/contact', contactRoutes);

app.use('/api', (req, res) => {
    res.status(404).json({ msg: 'API route not found' });
});

app.use((err, req, res, next) => {
    if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
        return res.status(400).json({ msg: 'Invalid JSON payload' });
    }
    if (err.message === 'Not allowed by CORS') {
        return res.status(403).json({ msg: 'Origin not allowed by CORS policy' });
    }
    console.error('Unhandled error:', err.message);
    if (res.headersSent) {
        return next(err);
    }
    res.status(500).json({ msg: 'Internal Server Error' });
});

const startServer = async () => {
    try {
        if (process.platform === 'win32') {
            try {
                require('dns').setServers(['8.8.8.8']);
            } catch (dnsErr) {
                console.warn('Could not override DNS servers:', dnsErr.message);
            }
        }
        if (!process.env.MONGO_URI) {
            throw new Error('MONGO_URI environment variable is not set');
        }
        await mongoose.connect(process.env.MONGO_URI);
        console.log('Connected to MongoDB');
    } catch (err) {
        console.error('MongoDB connection error details:', err.message || err);
    }

    app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
    });
};

startServer();
