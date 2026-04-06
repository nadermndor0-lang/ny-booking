import { Router } from 'express';
import * as servicesController from './services.controller';

const router = Router();

// Public: List all active services
router.get('/', servicesController.getAllServices);

export default router;
