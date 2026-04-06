import { Request, Response, NextFunction } from 'express';
import bcrypt from 'bcryptjs';
import prisma from '../../lib/prisma';
import { generateAccessToken } from '../../utils/jwt';
import { UnauthorizedError } from '../../utils/errors';

export const login = async (req: Request, res: Response, next: NextFunction) => {
  try {
    let { email, password } = req.body;
    email = email?.trim();
    password = password?.trim();
    
    // Check if user exists
    const user = await prisma.user.findUnique({
      where: { email },
      include: { employeeProfile: true } // grab the employee record if exists
    });

    if (!user) {
      throw new UnauthorizedError('البريد الإلكتروني أو كلمة السر غير صحيحة');
    }

    // Compare password
    const isMatched = await bcrypt.compare(password, user.password);
    if (!isMatched) {
      throw new UnauthorizedError('البريد الإلكتروني أو كلمة السر غير صحيحة');
    }

    const payload = {
      userId: user.id,
      role: user.role,
      employeeId: user.employeeProfile?.id
    };

    const token = generateAccessToken(payload);

    res.status(200).json({
      status: 'success',
      data: {
        token,
        user: {
          id: user.id,
          firstName: user.firstName,
          lastName: user.lastName,
          email: user.email,
          role: user.role,
          employeeId: user.employeeProfile?.id
        }
      }
    });

  } catch (error) {
    next(error);
  }
};
