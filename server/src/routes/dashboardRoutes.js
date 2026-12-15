import { Router } from 'express';
import { protect } from '../middleware/auth.js';
import { stats,activity } from '../controllers/dashboardController.js';
const router=Router();
router.use(protect);
router.get('/stats',stats);
router.get('/activity',activity);
export default router;
