import { Router } from 'express';
import {
  createField,
  getFields,
  getFieldDashboard,
  regenerateField,
  simulateDrought,
  deleteField,
} from '../controllers/fieldController.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

// Every field route is account-scoped: farmers only ever see their own fields
router.post('/', requireAuth, createField);
router.get('/', requireAuth, getFields);
router.get('/:id/dashboard', requireAuth, getFieldDashboard);
router.post('/:id/regenerate', requireAuth, regenerateField);
router.post('/:id/simulate-drought', requireAuth, simulateDrought);
router.delete('/:id', requireAuth, deleteField);

export default router;
