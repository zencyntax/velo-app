// backend/src/middlewares/auth.ts
import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { prisma } from '../lib/prisma';

const JWT_SECRET = process.env.JWT_SECRET || 'velo_dev_secret';

export interface AuthPayload {
  userId: string;
  role: 'member' | 'admin';
}

export interface AuthRequest extends Request {
  auth?: AuthPayload;
}

export function signToken(payload: AuthPayload): string {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: '7d' });
}

export async function requireAuth(req: AuthRequest, res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Token autentikasi tidak ditemukan.' });
  }

  try {
    const token = header.slice(7);
    const decoded = jwt.verify(token, JWT_SECRET) as AuthPayload;

    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      select: { id: true, role: true, accountStatus: true },
    });

    if (!user) {
      return res.status(401).json({ message: 'Akun tidak valid.' });
    }

    if (user.accountStatus === 'suspended') {
      return res.status(403).json({
        message: 'Akun dinonaktifkan. Hubungi pengelola program.',
      });
    }

    req.auth = { userId: user.id, role: user.role };
    return next();
  } catch {
    return res.status(401).json({ message: 'Sesi berakhir atau token tidak valid.' });
  }
}

export function requireAdmin(req: AuthRequest, res: Response, next: NextFunction) {
  if (!req.auth || req.auth.role !== 'admin') {
    return res.status(403).json({ message: 'Akses khusus admin ditolak.' });
  }
  return next();
}