import { Request, Response } from "express";
import httpStatus from "http-status";

/**
 * Handles requests to undefined API routes with a structured 404 payload.
 */
export const notFoundHandler = (req: Request, res: Response): void => {
  res.status(httpStatus.NOT_FOUND).json({
    success: false,
    message: "API route not found.",
    errorDetails: {
      path: req.originalUrl,
      method: req.method,
    },
  });
};
