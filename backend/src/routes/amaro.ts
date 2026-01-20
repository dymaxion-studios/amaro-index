import { Router } from 'express';
import {
  getAllAmaros,
  getAmaroById,
  createAmaro,
  updateAmaro,
  deleteAmaro,
  upsertFlavorProfile,
  addTastingNote,
} from '../controllers/amaroController';

const router = Router();

// Amaro CRUD routes
router.get('/', getAllAmaros);
router.get('/:id', getAmaroById);
router.post('/', createAmaro);
router.put('/:id', updateAmaro);
router.delete('/:id', deleteAmaro);

// Flavor profile routes
router.put('/:id/flavor-profile', upsertFlavorProfile);

// Tasting note routes
router.post('/:id/tasting-notes', addTastingNote);

export default router;
