import { db } from '../db.js';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import 'dotenv/config';

export const normalisePhone = (phone) => {
    let p = String(phone).replace(/\D/g, '');
    if (p.startsWith('0')) p = '254' + p.slice(1);
    else if (p.startsWith('7') || p.startsWith('1')) p = '254' + p;
    return p.slice(0, 12);
};

export async function login(req, res, next) {
    try {
        const { phone, password } = req.body;
        if (!phone || !password) return res.status(400).json({ message: 'Phone and password are required.' });

        const normPhone = normalisePhone(phone);
        
        // STRICT SECURITY: Only allow Admins and SuperAdmins to log in
        const [users] = await db.execute(
            'SELECT * FROM Farmers WHERE Phone = ? AND Role IN ("Admin", "SuperAdmin")', 
            [normPhone]
        );
        
        if (users.length === 0) return res.status(401).json({ message: 'Unauthorized access. Factory personnel only.' });

        const valid = await bcrypt.compare(password, users[0].PasswordHash);
        if (!valid) return res.status(401).json({ message: 'Invalid credentials.' });

        const token = jwt.sign(
            { 
                id: users[0].FarmerID, 
                farmerId: users[0].FarmerID, 
                FarmerID: users[0].FarmerID,
                role: users[0].Role 
            }, 
            process.env.JWT_SECRET, 
            { expiresIn: process.env.JWT_EXPIRES_IN }
        );

        const userData = {
            id: users[0].FarmerID,
            farmerId: users[0].FarmerID,
            role: users[0].Role,
            Role: users[0].Role,
            name: users[0].FullName,
            fullName: users[0].FullName
        };

        res.json({ token, user: userData, farmer: userData });
    } catch (err) {
        next(err);
    }
}