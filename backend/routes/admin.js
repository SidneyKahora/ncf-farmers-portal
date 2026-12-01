import express from 'express';
import multer from 'multer';
import fs from 'fs';
import path from 'path';
import { addTender, updateTender, deleteTender, getAdmins, addAdmin, removeAdmin } from '../controllers/adminController.js';
import { requireAuth } from '../middleware/auth.js';
import { requireAdmin } from '../middleware/admin.js';

const router = express.Router();

// Ensure uploads directory exists
const uploadDir = path.resolve('uploads');
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, uploadDir),
    filename: (req, file, cb) => {
        const ext = path.extname(file.originalname);
        const safeName = file.originalname.replace(ext, '').toLowerCase().replace(/[^a-z0-9]+/g, '-');
        cb(null, `${Date.now()}-${safeName}${ext}`);
    }
});

const upload = multer({
    storage,
    limits: { fileSize: 5 * 1024 * 1024 }, // 5MB max
    fileFilter: (req, file, cb) => {
        if (file.mimetype.startsWith('image/')) cb(null, true);
        else cb(new Error('Only image files are allowed.'));
    }
});

// Apply auth middlewares to all admin routes
router.use(requireAuth, requireAdmin);

router.post('/tenders', upload.single('image'), addTender);
router.put('/tenders/:id', upload.single('image'), updateTender);
router.delete('/tenders/:id', deleteTender);

router.get('/users', getAdmins);
router.post('/users', addAdmin);
router.delete('/users/:id', removeAdmin);

export default router;