import {AppError} from "../../lib/Errors/error";

export const otpExpired = new AppError('OTP expired, please resend OTP', 404);// 404
export const invalidCode = new AppError('invalid code', 400);// 400
export const invalidPassword = new AppError('invalid password', 403);// 403