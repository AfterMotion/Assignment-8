/**
 * Operational application error carrying an HTTP status code and optional structured details.
 */
export class AppError extends Error {
  public readonly statusCode: number;
  public readonly errorDetails?: unknown;

  constructor(statusCode: number, message: string, errorDetails?: unknown) {
    super(message);
    this.statusCode = statusCode;
    this.errorDetails = errorDetails;
    Object.setPrototypeOf(this, AppError.prototype);
  }
}
