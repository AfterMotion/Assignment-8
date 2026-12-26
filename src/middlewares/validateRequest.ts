import { NextFunction, Request, Response } from "express";
import { ZodType } from "zod";

/**
 * Validates and parses the request body against the given Zod schema.
 */
export const validateRequest = (schema: ZodType) => {
  return async (
    req: Request,
    _res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      req.body = await schema.parseAsync(req.body ?? {});
      next();
    } catch (error) {
      next(error);
    }
  };
};
