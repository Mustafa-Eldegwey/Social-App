import { Router } from 'express';
import { AuthController } from './controller/auth.controller';

export const authController = Router();
const auth = new AuthController();

authController.post('/register', auth.register);
authController.post('/verify-account', auth.verifyAccount);
authController.post('/send-otp', auth.sendOtp);
authController.post('/login', auth.login);
authController.post('/google', auth.google);
authController.post('/refresh-token', auth.refresh);
authController.post('/logout', auth.logout);
authController.post('/password-reset', auth.passwordReset);
authController.post('/password-reset/confirm', auth.confirmPasswordReset);
