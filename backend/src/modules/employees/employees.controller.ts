import { Request, Response, NextFunction } from 'express';
import prisma from '../../lib/prisma';
import { NotFoundError, BadRequestError } from '../../utils/errors';
import { addMinutes, parse, format, isBefore, startOfDay, endOfDay } from 'date-fns';

export const getEmployees = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const employees = await prisma.employee.findMany({
      where: { isActive: true },
      include: {
        user: {
          select: { firstName: true, lastName: true },
        },
        services: {
          select: { id: true, name: true, duration: true, price: true },
        },
      },
    });

    const mapped = employees.map((emp: any) => ({
      id: emp.id,
      firstName: emp.user.firstName,
      lastName: emp.user.lastName,
      position: emp.position,
      bio: emp.bio,
      avatarUrl: emp.avatarUrl,
      services: emp.services,
    }));

    res.json({ status: 'success', data: mapped });
  } catch (error) {
    next(error);
  }
};

export const getEmployeeAvailability = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const { date, serviceId } = req.query;

    if (!date || typeof date !== 'string') {
      throw new BadRequestError('Date query parameter is required (YYYY-MM-DD)');
    }
    if (!serviceId || typeof serviceId !== 'string') {
      throw new BadRequestError('serviceId query parameter is required');
    }

    // 1. Get Employee and Service
    const employee = await prisma.employee.findUnique({
      where: { id, isActive: true },
    });
    if (!employee) throw new NotFoundError('Employee not found or inactive');

    const service = await prisma.service.findUnique({
      where: { id: serviceId, isActive: true },
    });
    if (!service) throw new NotFoundError('Service not found or inactive');

    const targetDate = parse(date, 'yyyy-MM-dd', new Date());
    const dayOfWeek = format(targetDate, 'EEEE').toUpperCase() as any;

    // 2. Get Employee Schedule for the day
    const schedule = await prisma.schedule.findUnique({
      where: { employeeId_dayOfWeek: { employeeId: id, dayOfWeek } },
    });

    if (!schedule || !schedule.isWorking) {
      return res.json({ status: 'success', data: [] });
    }

    // 3. Get existing appointments for the day
    const appointments = await prisma.appointment.findMany({
      where: {
        employeeId: id,
        startTime: {
          gte: startOfDay(targetDate),
          lte: endOfDay(targetDate),
        },
        status: { not: 'CANCELLED' },
      },
    });

    // 4. Generate Slots
    const slots: string[] = [];
    let currentSlot = parse(schedule.startTime, 'HH:mm', targetDate);
    const endTime = parse(schedule.endTime, 'HH:mm', targetDate);

    // Provide slots with 15 or 30-min increments
    // Let's use 30-min slots for simplicity
    while (isBefore(addMinutes(currentSlot, service.duration), endTime) || addMinutes(currentSlot, service.duration).getTime() === endTime.getTime()) {
      const slotStart = currentSlot;
      const slotEnd = addMinutes(currentSlot, service.duration);
      
      // Check if slot overlaps with any appointment
      const isOverlap = appointments.some(app => {
        const appStart = typeof app.startTime === 'string' ? new Date(app.startTime) : app.startTime;
        const appEnd = typeof app.endTime === 'string' ? new Date(app.endTime) : app.endTime;
        return (slotStart < appEnd && slotEnd > appStart);
      });

      // Simple min-notice check: if slot is in the past or < 2h from now
      const now = new Date();
      const minNotice = addMinutes(now, 120); // 2 hours

      if (!isOverlap && !isBefore(slotStart, minNotice)) {
        slots.push(format(slotStart, 'HH:mm'));
      }

      currentSlot = addMinutes(currentSlot, 30); // 30 min increment
    }

    res.json({ status: 'success', data: slots });
  } catch (error) {
    next(error);
  }
};
