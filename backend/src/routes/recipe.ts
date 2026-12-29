import { Router } from 'express';
import { listRecipes, submitRecipe, listPending, reviewRecipe, requireAdmin } from '../controllers/recipeController';

const router = Router();

router.get('/', listRecipes);
router.post('/', submitRecipe);
router.get('/pending', requireAdmin, listPending);
router.post('/:id/review', requireAdmin, reviewRecipe);

export default router;
