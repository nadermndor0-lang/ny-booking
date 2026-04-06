import { Request, Response, NextFunction } from 'express';
import prisma from '../../lib/prisma';

export const getAllServices = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const services = await prisma.service.findMany({
      where: { isActive: true },
      orderBy: { name: 'asc' },
    });
    res.json({ status: 'success', data: services });
  } catch (error) {
    next(error);
  }
};
