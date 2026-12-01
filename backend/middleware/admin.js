import { db } from '../db.js';

export async function requireAdmin(req, res, next) {
    try {
        const payload = req.user || req.farmer || {};
        const userId = payload.id ?? payload.farmerId ?? payload.FarmerID ?? payload.sub;

        if (!userId) {
            return res.status(401).json({ message: 'Unauthorized. Please sign in again.' });
        }

        const [rows] = await db.execute(
            'SELECT Role FROM Farmers WHERE FarmerID = ?',
            [userId]
        );

        if (!rows.length || !['Admin', 'SuperAdmin'].includes(rows[0].Role)) {
            return res.status(403).json({ message: 'Forbidden. Admin access required.' });
        }

        const normalizedUser = {
            ...payload,
            id: userId,
            farmerId: userId,
            FarmerID: userId,
            role: rows[0].Role
        };

        req.user = normalizedUser;
        req.farmer = normalizedUser;
        next();
    } catch (err) {
        next(err);
    }
}