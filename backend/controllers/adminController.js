import { db } from '../db.js';
import bcrypt from 'bcrypt';
import { normalisePhone } from './authController.js';

// --- TENDER MANAGEMENT ---
export async function addTender(req, res, next) {
    try {
        const { cropName, expectedDurationDays, imageURL } = req.body;
        if (!cropName || !expectedDurationDays) {
            return res.status(400).json({ message: 'Crop name and duration are required.' });
        }

        const finalImageURL = req.file
            ? `${req.protocol}://${req.get('host')}/uploads/${req.file.filename}`
            : (imageURL || null);

        await db.execute(
            'INSERT INTO PostedContracts (CropName, ExpectedDurationDays, ImageURL, Status) VALUES (?, ?, ?, "Open")',
            [cropName.trim(), Number(expectedDurationDays), finalImageURL]
        );

        res.status(201).json({ message: 'Tender posted successfully.' });
    } catch (err) {
        next(err);
    }
}

export async function updateTender(req, res, next) {
    try {
        const { id } = req.params;
        const { cropName, expectedDurationDays, imageURL } = req.body;
        if (!cropName || !expectedDurationDays) {
            return res.status(400).json({ message: 'Crop name and duration are required.' });
        }

        const finalImageURL = req.file
            ? `${req.protocol}://${req.get('host')}/uploads/${req.file.filename}`
            : (imageURL || null);

        const [result] = await db.execute(
            'UPDATE PostedContracts SET CropName = ?, ExpectedDurationDays = ?, ImageURL = ? WHERE PostID = ?',
            [cropName.trim(), Number(expectedDurationDays), finalImageURL, id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'Tender not found.' });
        }

        res.json({ message: 'Tender updated successfully.' });
    } catch (err) {
        next(err);
    }
}

export async function deleteTender(req, res, next) {
    try {
        const { id } = req.params;
        const [result] = await db.execute('DELETE FROM PostedContracts WHERE PostID = ?', [id]);
        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'Tender not found or already deleted.' });
        }
        res.json({ message: 'Tender deleted successfully.' });
    } catch (err) {
        if (err.code === 'ER_ROW_IS_REFERENCED_2') {
            return res.status(400).json({ message: 'Cannot delete this tender because farmers have already applied. Please close it instead.' });
        }
        next(err);
    }
}

// --- ADMIN MANAGEMENT ---
export async function getAdmins(req, res, next) {
    try {
        const [admins] = await db.query(
            `SELECT FarmerID, FullName, Phone, Role FROM Farmers WHERE Role IN ('Admin', 'SuperAdmin') ORDER BY FarmerID DESC`
        );
        res.json(admins);
    } catch (err) {
        next(err);
    }
}

export async function addAdmin(req, res, next) {
    try {
        const requesterId = req.user?.id ?? req.user?.farmerId ?? req.user?.FarmerID;
        const [requester] = await db.execute('SELECT Role FROM Farmers WHERE FarmerID = ?', [requesterId]);
        if (!requester.length || requester[0].Role !== 'SuperAdmin') {
            return res.status(403).json({ message: 'Action denied. Only a Super Admin can add new personnel.' });
        }

        const { fullName, phone, password } = req.body;
        if (!fullName || !phone || !password) {
            return res.status(400).json({ message: 'All fields are required.' });
        }

        const normPhone = normalisePhone(phone);
        if (!/^254[71]\d{8}$/.test(normPhone)) {
            return res.status(400).json({ message: 'Enter a valid Kenyan phone number (e.g. 0712 345 678).' });
        }

        const hash = await bcrypt.hash(password, 10);

        await db.execute(
            `INSERT INTO Farmers (FullName, Phone, PasswordHash, Role) VALUES (?, ?, ?, 'Admin')`,
            [fullName, normPhone, hash]
        );
        res.status(201).json({ message: 'Admin account created successfully.' });
    } catch (err) {
        if (err.code === 'ER_DUP_ENTRY') {
            return res.status(400).json({ message: 'An account with this phone number already exists.' });
        }
        next(err);
    }
}

export async function removeAdmin(req, res, next) {
    try {
        const { id } = req.params;
        const requesterId = req.user?.id ?? req.user?.farmerId ?? req.user?.FarmerID;

        if (Number(id) === Number(requesterId)) {
            return res.status(400).json({ message: 'You cannot delete your own admin account.' });
        }

        const [requester] = await db.execute('SELECT Role FROM Farmers WHERE FarmerID = ?', [requesterId]);
        if (!requester.length || requester[0].Role !== 'SuperAdmin') {
            return res.status(403).json({ message: 'Action denied. Only a Super Admin can remove personnel.' });
        }

        await db.execute(`DELETE FROM Farmers WHERE FarmerID = ? AND Role IN ('Admin', 'SuperAdmin')`, [id]);
        res.json({ message: 'Admin removed successfully.' });
    } catch (err) {
        next(err);
    }
}