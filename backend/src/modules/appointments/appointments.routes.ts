import { Router } from 'express';
import * as appointmentsController from './appointments.controller';
import { validate } from '../../middleware/validate';
import { createAppointmentSchema } from './appointments.schema';
import { bookingLimiter } from '../../middleware/rateLimiter';
import { authenticate } from '../../middleware/auth';

const router = Router();

// Public: Create a new appointment
router.post(
  '/',
  bookingLimiter,
  validate(createAppointmentSchema),
  appointmentsController.createAppointment
);

// Admin/Employee: Get all appointments
router.get(
  '/',
  authenticate,
  appointmentsController.getAppointments
);

// Admin/Employee: Update appointment status
router.patch(
  '/:id/status',
  authenticate,
  appointmentsController.updateAppointmentStatus
);

export default router;
