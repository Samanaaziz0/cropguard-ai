import { Router } from 'express';
import { getAlerts, markAlertRead } from '../controllers/alertController.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

router.get('/', requireAuth, getAlerts);
router.put('/:id/read', requireAuth, markAlertRead);

export default router;
