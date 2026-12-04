import { Router } from 'express';
import {
  createApplication,
  deleteApplication,
  getApplication,
  getStats,
  listApplications,
  updateApplication,
} from '../controllers/application.controller.js';
import { validate } from '../middleware/validate.js';
import {
  createApplicationSchema,
  listQuerySchema,
  updateApplicationSchema,
} from '../validators/schemas.js';

const router = Router();

router.get('/', validate(listQuerySchema, 'query'), listApplications);
router.get('/stats', getStats);
router.post('/', validate(createApplicationSchema), createApplication);
router.get('/:id', getApplication);
router.patch('/:id', validate(updateApplicationSchema), updateApplication);
router.delete('/:id', deleteApplication);

export default router;
