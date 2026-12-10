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
import { authenticateJWT, requireAnglerOwner } from '../middleware/auth.middleware';
import { requireAdmin } from '../middleware/auth.middleware';

const router = Router();
const anglerController = new AnglerController();

router.use(authenticateJWT); // Apply JWT authentication to all routes in this router

// Angler routes
router.get('/', requireAdmin, anglerController.getAnglers);
router.post('/', validate(createAnglerZSchema), anglerController.createAngler);
router.get('/me', anglerController.getMyAngler);
router.get('/:id', requireAnglerOwner, anglerController.getAnglerById);
router.put('/:id', requireAnglerOwner, validate(updateAnglerZSchema), anglerController.updateAngler);
router.delete('/:id', requireAnglerOwner, anglerController.deleteAngler);

// Session routes
router.post('/:anglerId/sessions', requireAnglerOwner, validate(createSessionZSchema), anglerController.addSessionToAngler);
router.put('/:anglerId/sessions/:sessionId', requireAnglerOwner, validate(updateSessionZSchema), anglerController.updateSessionInAngler);
router.delete('/:anglerId/sessions/:sessionId', requireAnglerOwner, anglerController.deleteSessionFromAngler);

// Catch routes
router.post('/:anglerId/sessions/:sessionId/catches', requireAnglerOwner, validate(catchZSchema), anglerController.addCatchToSession);
router.put('/:anglerId/sessions/:sessionId/catches/:catchId', requireAnglerOwner, validate(updateCatchZSchema), anglerController.updateCatchInSession);
router.delete('/:anglerId/sessions/:sessionId/catches/:catchId', requireAnglerOwner, anglerController.deleteCatchFromSession);

export default router;