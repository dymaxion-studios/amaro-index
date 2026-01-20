import { Router } from 'express';
import {
  getAllManufacturers,
  getManufacturerById,
  createManufacturer,
  updateManufacturer,
  deleteManufacturer,
} from '../controllers/manufacturerController';

const router = Router();

router.get('/', getAllManufacturers);
router.get('/:id', getManufacturerById);
router.post('/', createManufacturer);
router.put('/:id', updateManufacturer);
router.delete('/:id', deleteManufacturer);

export default router;
