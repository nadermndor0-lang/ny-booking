import { Router } from 'express';
import * as employeesController from './employees.controller';

const router = Router();

// Public: List active employees
router.get('/', employeesController.getEmployees);

// Public: Get availability
router.get('/:id/availability', employeesController.getEmployeeAvailability);

export default router;
