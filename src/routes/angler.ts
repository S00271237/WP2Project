import { Router } from 'express';
import { AnglerController } from '../controllers/anglers';
import { 
  createAnglerZSchema, 
  updateAnglerZSchema, 
  createSessionZSchema, 
  updateSessionZSchema, 
  catchZSchema, 
  updateCatchZSchema 
} from '../models/anglers';
import { validate } from '../middleware/validate.middleware';
import { authenticateJWT } from '../middleware/auth.middleware';
import { requireAdmin } from '../middleware/auth.middleware';

const router = Router();
const anglerController = new AnglerController();

router.use(authenticateJWT); // Apply JWT authentication to all routes in this router

// Angler Profile Routes
router.get('/', requireAdmin, anglerController.getAnglers); // Only admins can get all anglers
router.post('/', validate(createAnglerZSchema), anglerController.createAngler);
router.get('/me', authenticateJWT, anglerController.getMyAngler);
router.get('/:id', anglerController.getAnglerById);
router.put('/:id', validate(updateAnglerZSchema), anglerController.updateAngler);
router.delete('/:id', anglerController.deleteAngler);

// Fishing Session Sub-Routes
router.post('/:anglerId/sessions', validate(createSessionZSchema), anglerController.addSessionToAngler);
router.put('/:anglerId/sessions/:sessionId', validate(updateSessionZSchema), anglerController.updateSessionInAngler);
router.delete('/:anglerId/sessions/:sessionId', anglerController.deleteSessionFromAngler);

// Fishing Catch Sub-Routes
router.post('/:anglerId/sessions/:sessionId/catches', validate(catchZSchema), anglerController.addCatchToSession);
router.put('/:anglerId/sessions/:sessionId/catches/:catchId', validate(updateCatchZSchema), anglerController.updateCatchInSession);
router.delete('/:anglerId/sessions/:sessionId/catches/:catchId', anglerController.deleteCatchFromSession);

export default router;