import { Router } from 'express';
import {
  getAllReviewers,
  getReviewerById,
} from '../controllers/reviewerController';

const router = Router();

router.get('/', getAllReviewers);
router.get('/:id', getReviewerById);

export default router;
