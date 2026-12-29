import { Router } from 'express';
import { requireAdmin } from '../controllers/recipeController';
import { submitBottle, listPendingBottles, reviewBottle } from '../controllers/bottleSubmissionController';

const router = Router();

router.post('/', submitBottle);
router.get('/pending', requireAdmin, listPendingBottles);
router.post('/:id/review', requireAdmin, reviewBottle);

export default router;
