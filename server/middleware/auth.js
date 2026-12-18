const jwt = require('jsonwebtoken');

module.exports = function (req, res, next) {
    // Support both x-auth-token and Authorization: Bearer <token>
    const authHeader = req.header('authorization');
    const bearerToken =
        authHeader && authHeader.startsWith('Bearer ')
            ? authHeader.slice(7).trim()
            : null;
    const token = req.header('x-auth-token') || bearerToken;

    if (!token) {
        return res.status(401).json({ msg: 'No token, authorization denied' });
    }

    if (!process.env.JWT_SECRET) {
        console.error('JWT_SECRET environment variable is not set');
        return res.status(500).json({ msg: 'Server configuration error' });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decoded.user;
        next();
    } catch {
        res.status(401).json({ msg: 'Token is not valid' });
    }
};
