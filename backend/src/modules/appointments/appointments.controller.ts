import { Request, Response, NextFunction } from 'express';
import prisma from '../../lib/prisma';
import { BadRequestError, NotFoundError, ConflictError } from '../../utils/errors';
import { parse, addMinutes } from 'date-fns';

export const createAppointment = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { employeeId, serviceId, date, time, guestName, guestEmail, guestPhone, notes } = req.body;

    // 1. Verify Employee & Service
    const employee = await prisma.employee.findUnique({
      where: { id: employeeId, isActive: true },
    });
    if (!employee) throw new NotFoundError('Employee not found or inactive');

    const service = await prisma.service.findUnique({
      where: { id: serviceId, isActive: true },
    });
    if (!service) throw new NotFoundError('Service not found or inactive');

    // Make sure employee offers this service
    const employeeWithService = await prisma.employee.findFirst({
      where: {
        id: employeeId,
        services: { some: { id: serviceId } }
      }
    });

    if (!employeeWithService) {
      throw new BadRequestError('This employee does not offer the selected service');
    }

    // 2. Calculate Start and End Time
    const startDateTime = parse(`${date} ${time}`, 'yyyy-MM-dd HH:mm', new Date());
    const endDateTime = addMinutes(startDateTime, service.duration);

    // 3. Double booking conflict check
    const existingConflicts = await prisma.appointment.findFirst({
      where: {
        employeeId,
        status: { not: 'CANCELLED' },
        OR: [
          {
            startTime: { lt: endDateTime },
            endTime: { gt: startDateTime },
          }
        ]
      }
    });

    if (existingConflicts) {
      throw new ConflictError('This time slot is no longer available. Please select another time.');
    }

    // 4. Create Appointment
    const appointment = await prisma.appointment.create({
      data: {
        employeeId,
        serviceId,
        startTime: startDateTime,
        endTime: endDateTime,
        guestName,
        guestEmail,
        guestPhone,
        notes,
        status: 'PENDING',
      },
      include: {
        employee: { include: { user: { select: { firstName: true, lastName: true } } } },
        service: true,
      }
    });

    res.status(201).json({
      status: 'success',
      data: {
        id: appointment.id,
        employee: `${appointment.employee.user.firstName} ${appointment.employee.user.lastName}`,
        service: appointment.service.name,
        startTime: appointment.startTime,
        endTime: appointment.endTime,
        status: appointment.status,
      }
    });
  } catch (error) {
    next(error);
  }
};

export const getAppointments = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { role, employeeId } = req.user!;
    
    // Admin sees all, Employee sees only theirs
    const whereClause = role === 'ADMIN' ? {} : { employeeId };

    const appointments = await prisma.appointment.findMany({
      where: whereClause,
      orderBy: { startTime: 'desc' },
      include: {
        service: true,
        employee: { include: { user: true } }
      }
    });
    res.status(200).json({ status: 'success', data: appointments });
  } catch (error) {
    next(error);
  }
};

export const updateAppointmentStatus = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const appointment = await prisma.appointment.update({
      where: { id },
      data: { status },
      include: { service: true, employee: { include: { user: true } } }
    });
    res.status(200).json({ status: 'success', data: appointment });
  } catch (error) {
    next(error);
  }
};
