import { AppError } from "../Errors/error";
import jwt, { JwtPayload } from "jsonwebtoken";
import { env } from "../config/env";
import {NextFunction, Request, Response } from "express";



export function authGuard(req: Request, res: Response, next:NextFunction) {
  try {
    // logic of check token
    const token = req.cookies.access_token;
    if (!token) throw new AppError("No token provided", 403);
    req.user = jwt.verify(token, env.jwt.secret) as JwtPayload
    next();
  } catch (error) {
    next(error);
  }
}
