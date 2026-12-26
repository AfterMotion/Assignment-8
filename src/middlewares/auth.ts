import { NextFunction, Request, Response } from "express";
import httpStatus from "http-status";
import { AppError } from "../errors/AppError";
import { prisma } from "../lib/prisma";
import { verifyAccessToken } from "../utils/jwt";

/**
 * Extracts a JWT from the Authorization header, supporting both raw tokens
 * and standard "Bearer <token>" prefixes.
 */
const extractToken = (headerValue: string | undefined): string | null => {
  if (!headerValue) {
    return null;
  }
  const trimmed = headerValue.trim();
  if (!trimmed) {
    return null;
  }
  if (trimmed.toLowerCase().startsWith("bearer ")) {
    const token = trimmed.slice(7).trim();
    return token || null;
  }
  return trimmed;
};

/**
 * Verifies the caller's JWT and attaches the authenticated user to req.user.
 */
export const auth = async (
  req: Request,
  _res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const token = extractToken(req.headers.authorization);

    if (!token) {
      throw new AppError(httpStatus.UNAUTHORIZED, "Unauthorized Access", {
        message: "Authorization token is missing.",
      });
    }

    const decoded = verifyAccessToken(token);

    const user = await prisma.user.findUnique({
      where: { id: decoded.id },
      select: { id: true, email: true },
    });

    if (!user) {
      throw new AppError(httpStatus.UNAUTHORIZED, "Unauthorized Access", {
        message: "User associated with this token no longer exists.",
      });
    }

    req.user = user;
    next();
  } catch (error) {
    next(error);
  }
};
