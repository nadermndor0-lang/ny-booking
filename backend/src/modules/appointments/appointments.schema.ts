import { z } from 'zod';

export const createAppointmentSchema = z.object({
  body: z.object({
    employeeId: z.string().uuid(),
    serviceId: z.string().uuid(),
    date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be YYYY-MM-DD'),
    time: z.string().regex(/^\d{2}:\d{2}$/, 'Time must be HH:mm (24h format)'),
    guestName: z.string().min(2, 'Name must be at least 2 characters'),
    guestEmail: z.string().email('Invalid email address'),
    guestPhone: z.string().min(8, 'Phone number must be at least 8 characters'),
    notes: z.string().optional(),
  }),
});
