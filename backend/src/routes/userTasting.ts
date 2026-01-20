import { Router } from 'express';
import {
  getMyTastings,
  addToTastings,
  updateTasting,
  removeTasting,
  checkTasted,
} from '../controllers/userTastingController';
import { authenticateToken } from '../middleware/auth';

const router = Router();

// All routes require authentication
router.use(authenticateToken);

router.get('/', getMyTastings);
router.post('/', addToTastings);
router.put('/:id', updateTasting);
router.delete('/:id', removeTasting);
router.get('/check/:amaroId', checkTasted);

export default router;
