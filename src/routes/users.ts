import { Router } from 'express';
import { AuthController } from '../controllers/auth';

import { validate } from '../middleware/validate.middleware';

import { registerZSchema } from '../models/users';

import { loginZSchema } from '../models/users';
import { authenticateJWT, requireAdmin } from '../middleware/auth.middleware';

const router = Router();
const authController = new AuthController();


router.post('/register', validate(registerZSchema), authController.register);
router.post('/login', validate(loginZSchema), authController.login);
router.get('/me', authenticateJWT, authController.me);
router.get('/users', authenticateJWT, requireAdmin, authController.getUsers);
router.delete('/users/:id', authenticateJWT, requireAdmin, authController.deleteUser);
router.post('/refresh', authController.refresh);
router.post('/logout', authController.logout);


export default router;
