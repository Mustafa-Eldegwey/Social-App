import { NextFunction, Request, Response } from "express";
import { AppError } from "./error.js";

export function globalErrorHandler(err:AppError, req:Request, res:Response, _next:NextFunction) {

  if (err.isOprational) {
    return res.status(err.statusCode).json({
      message: err.message,
      success: false,
    });
  }
  return res.status(500).json({
    error: "Something went wrong",
    success: false,
  });
}
