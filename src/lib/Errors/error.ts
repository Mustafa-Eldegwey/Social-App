export class AppError extends Error{
  constructor(message: string, public statusCode: number, public isOprational: boolean = true) {
    super(message);
    this.statusCode = statusCode;
    this.isOprational = isOprational;
    Error.captureStackTrace(this, this.constructor);
  }
}

