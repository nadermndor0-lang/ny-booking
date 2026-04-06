import { Router } from 'express';
import * as authController from './auth.controller';
// import { authLimiter } from '../../middleware/rateLimiter'; // Disabled for dev

const router = Router();

router.post('/login', authController.login);

export default router;
