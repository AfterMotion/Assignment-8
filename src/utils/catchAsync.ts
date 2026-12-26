import { NextFunction, Request, RequestHandler, Response } from "express";

/**
 * Wraps an async Express handler and forwards rejected promises to Express error middleware.
 */
export const catchAsync = (
  fn: (req: Request, res: Response, next: NextFunction) => Promise<unknown>
): RequestHandler => {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};
