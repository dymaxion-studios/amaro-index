import { Router } from 'express';
import {
  getAllStyleCategories,
  getStyleCategoryById,
} from '../controllers/styleCategoryController';

const router = Router();

router.get('/', getAllStyleCategories);
router.get('/:id', getStyleCategoryById);

export default router;
