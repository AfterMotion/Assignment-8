import { Prisma } from "@prisma/client";
import { ErrorRequestHandler } from "express";
import httpStatus from "http-status";
import { JsonWebTokenError, TokenExpiredError } from "jsonwebtoken";
import { ZodError } from "zod";
import { AppError } from "../errors/AppError";

interface ValidationIssue {
  field: string;
  message: string;
}

const formatZodError = (
  error: ZodError
): { statusCode: number; message: string; errorDetails: { issues: ValidationIssue[] } } => {
  const issues: ValidationIssue[] = error.issues.map((issue) => ({
    field: issue.path.length > 0 ? issue.path.join(".") : "body",
    message: issue.message,
  }));

  const message = issues.map((issue) => issue.message).join(" ");

  return {
    statusCode: httpStatus.BAD_REQUEST,
    message: message || "Validation failed.",
    errorDetails: { issues },
  };
};

const formatPrismaKnownError = (
  error: Prisma.PrismaClientKnownRequestError
): { statusCode: number; message: string; errorDetails: unknown } => {
  if (error.code === "P2002") {
    const target = Array.isArray(error.meta?.target)
      ? error.meta.target.join(", ")
      : "field";
    return {
      statusCode: httpStatus.CONFLICT,
      message: `A record with this ${target} already exists.`,
      errorDetails: { code: error.code, target: error.meta?.target },
    };
  }

  if (error.code === "P2025") {
    return {
      statusCode: httpStatus.NOT_FOUND,
      message: "Requested record was not found.",
      errorDetails: { code: error.code, meta: error.meta },
    };
  }

  if (error.code === "P2003") {
    return {
      statusCode: httpStatus.BAD_REQUEST,
      message: "Invalid reference to a related record.",
      errorDetails: { code: error.code, meta: error.meta },
    };
  }

  return {
    statusCode: httpStatus.BAD_REQUEST,
    message: "Database request failed.",
    errorDetails: { code: error.code, meta: error.meta },
  };
};

/**
 * Global Express error middleware that normalizes validation, authentication,
 * database, and unexpected errors into a consistent JSON response.
 */
export const globalErrorHandler: ErrorRequestHandler = (
  err,
  _req,
  res,
  _next
) => {
  let statusCode: number = httpStatus.INTERNAL_SERVER_ERROR;
  let message = "Something went wrong.";
  let errorDetails: unknown = err;

  if (err instanceof ZodError) {
    const formatted = formatZodError(err);
    statusCode = formatted.statusCode;
    message = formatted.message;
    errorDetails = formatted.errorDetails;
  } else if (err instanceof AppError) {
    statusCode = err.statusCode;
    message = err.message;
    errorDetails = err.errorDetails ?? { message: err.message };
  } else if (err instanceof TokenExpiredError || err instanceof JsonWebTokenError) {
    statusCode = httpStatus.UNAUTHORIZED;
    message = "Unauthorized Access";
    errorDetails = {
      name: err.name,
      message: err.message,
    };
  } else if (err instanceof Prisma.PrismaClientKnownRequestError) {
    const formatted = formatPrismaKnownError(err);
    statusCode = formatted.statusCode;
    message = formatted.message;
    errorDetails = formatted.errorDetails;
  } else if (err instanceof Prisma.PrismaClientValidationError) {
    statusCode = httpStatus.BAD_REQUEST;
    message = "Invalid database query payload.";
    errorDetails = { name: err.name };
  } else if (err instanceof SyntaxError && "body" in err) {
    statusCode = httpStatus.BAD_REQUEST;
    message = "Malformed JSON in request body.";
    errorDetails = { message: err.message };
  } else if (err instanceof Error) {
    message = err.message || message;
    errorDetails = {
      name: err.name,
      message: err.message,
    };
  }

  res.status(statusCode).json({
    success: false,
    message,
    errorDetails,
  });
};
