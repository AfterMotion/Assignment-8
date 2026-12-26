import { Response } from "express";

export interface PaginationMeta {
  total: number;
  page: number;
  limit: number;
}

interface ApiResponsePayload<T> {
  statusCode: number;
  message: string;
  meta?: PaginationMeta;
  data?: T;
}

/**
 * Sends a uniform JSON envelope matching the API specification.
 */
export const sendResponse = <T>(
  res: Response,
  payload: ApiResponsePayload<T>
): void => {
  const body: {
    success: true;
    statusCode: number;
    message: string;
    meta?: PaginationMeta;
    data?: T;
  } = {
    success: true,
    statusCode: payload.statusCode,
    message: payload.message,
  };

  if (payload.meta !== undefined) {
    body.meta = payload.meta;
  }
  if (payload.data !== undefined) {
    body.data = payload.data;
  }

  res.status(payload.statusCode).json(body);
};
