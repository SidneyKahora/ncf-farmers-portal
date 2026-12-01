import jwt from 'jsonwebtoken';
import 'dotenv/config';

export function requireAuth(req, res, next) {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : null;

    if (!token) {
        return res.status(401).json({ message: 'Missing authentication token.' });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const userId = decoded.id ?? decoded.farmerId ?? decoded.FarmerID ?? decoded.sub;

        const normalizedUser = {
            ...decoded,
            id: userId,
            farmerId: userId,
            FarmerID: userId,
            role: decoded.role ?? decoded.Role
        };

        req.user = normalizedUser;
        req.farmer = normalizedUser;
        next();
    } catch (err) {
        return res.status(401).json({ message: 'Invalid or expired token.' });
    }
}