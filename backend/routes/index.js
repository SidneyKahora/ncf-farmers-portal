import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { login } from '../controllers/authController.js';
import { getPostedContracts, applyForContract } from '../controllers/contractsController.js';
import { getActiveContracts, getMyApplications } from '../controllers/farmerController.js';
import publicRoutes from './public.js';
import adminRoutes from './admin.js';

const router = Router();

// No auth: landing page tenders + "Pitch Your Produce"
router.use('/public', publicRoutes);

// Factory staff only (auth + admin role enforced inside the router)
router.use('/admin', adminRoutes);

router.post('/auth/login', login);

router.get('/contracts/posted', requireAuth, getPostedContracts);
router.post('/contracts/apply', requireAuth, applyForContract);

router.get('/farmer/active', requireAuth, getActiveContracts);
router.get('/farmer/applications', requireAuth, getMyApplications);

export default router;
