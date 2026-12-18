const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

const normalizeOrigin = (value) => {
    const cleaned = String(value || '')
        .trim()
        .replace(/^['"]|['"]$/g, '')
        .replace(/\/+$/, '');
    if (!cleaned) return null;
    try {
        return new URL(cleaned).origin;
    } catch {
        return cleaned;
    }
};

const allowedOrigins = process.env.CLIENT_URL
    ? process.env.CLIENT_URL.split(',').map(normalizeOrigin).filter(Boolean)
    : null;

const corsOptions =
    allowedOrigins && allowedOrigins.length > 0
        ? {
              origin: (origin, callback) => {
                  // Allow server-to-server / curl requests without an Origin header
                  if (!origin) return callback(null, true);
                  if (allowedOrigins.includes('*') || allowedOrigins.includes(origin)) {
                      return callback(null, true);
                  }
                  console.warn(`CORS blocked origin: ${origin} (allowed: ${allowedOrigins.join(', ')})`);
                  return callback(new Error('Not allowed by CORS'));
              },
              credentials: true,
          }
        : undefined;

app.use(cors(corsOptions));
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
        corsMode: allowedOrigins && allowedOrigins.length > 0 ? 'allowlist' : 'open',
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

let reconnectTimer = null;

const connectDatabase = async () => {
    if (!process.env.MONGO_URI) {
        console.error('MongoDB connection error: MONGO_URI environment variable is not set');
        return false;
    }

    const cleanUri = process.env.MONGO_URI.trim().replace(/^['"]|['"]$/g, '');
    try {
        await mongoose.connect(cleanUri, {
            serverSelectionTimeoutMS: 10000,
        });
        console.log('Connected to MongoDB');
        if (reconnectTimer) {
            clearTimeout(reconnectTimer);
            reconnectTimer = null;
        }
        return true;
    } catch (err) {
        console.error('MongoDB connection error details:', err.message || err);
        if (!reconnectTimer) {
            reconnectTimer = setTimeout(() => {
                reconnectTimer = null;
                if (mongoose.connection.readyState === 0) {
                    console.log('Retrying MongoDB connection...');
                    connectDatabase();
                }
            }, 15000);
            if (typeof reconnectTimer.unref === 'function') {
                reconnectTimer.unref();
            }
        }
        return false;
    }
};

const startServer = async () => {
    if (process.platform === 'win32') {
        try {
            require('dns').setServers(['8.8.8.8']);
        } catch (dnsErr) {
            console.warn('Could not override DNS servers:', dnsErr.message);
        }
    }

    console.log(
        allowedOrigins && allowedOrigins.length > 0
            ? `CORS allowlist active: ${allowedOrigins.join(', ')}`
            : 'CORS allowlist not set (allowing all origins)'
    );

    await connectDatabase();

    app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
    });
};

startServer();
