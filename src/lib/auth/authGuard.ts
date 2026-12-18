import { AppError } from "../Errors/error";
import jwt, { JwtPayload } from "jsonwebtoken";
import { env } from "../config/env";
import {NextFunction, Request, Response } from "express";
import { cacheProvider } from "../cache/init";



export async function authGuard(req: Request, res: Response, next:NextFunction) {
  try {
    // logic of check token
    const authorization = req.headers.authorization;
    const cookie = req.headers.cookie?.split(';').map(value => value.trim()).find(value => value.startsWith('access_token='))?.slice('access_token='.length);
    const token = (req as Request & { cookies?: { access_token?: string } }).cookies?.access_token || cookie || (authorization?.startsWith('Bearer ') ? authorization.slice(7) : undefined);
    if (!token) throw new AppError("No token provided", 403);
    const payload = jwt.verify(token, env.jwt.secret) as JwtPayload & { id?: string };
    if (!payload.id || payload.tokenType !== 'access' || await cacheProvider.get(`revoked:${token}`)) throw new AppError("Invalid or revoked token", 401);
    req.user = payload
    next();
  } catch (error) {
    next(error);
  }
}
