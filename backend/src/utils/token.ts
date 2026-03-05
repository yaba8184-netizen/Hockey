import { randomBytes } from 'crypto';
import jwt from 'jsonwebtoken';
import { JwtPayload } from '../types';

export const generateInviteToken = (): string => {
  return randomBytes(32).toString('base64url');
};

export const generateAccessToken = (payload: JwtPayload): string => {
  return jwt.sign(payload, process.env.JWT_SECRET!, {
    expiresIn: process.env.JWT_EXPIRES_IN || '15m',
  });
};

export const generateRefreshToken = (payload: JwtPayload): string => {
  return jwt.sign(payload, process.env.JWT_REFRESH_SECRET!, {
    expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d',
  });
};
