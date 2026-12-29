import { Router } from 'express';
import { requireAdmin } from '../controllers/recipeController';
import { submitNote, listPendingNotes, reviewNote } from '../controllers/noteSubmissionController';

const router = Router();

router.post('/', submitNote);
router.get('/pending', requireAdmin, listPendingNotes);
router.post('/:id/review', requireAdmin, reviewNote);

export default router;
