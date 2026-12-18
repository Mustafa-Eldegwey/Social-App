import { Router } from 'express';
import { AuthController } from './controller/auth.controller';

export const authController = Router();
const auth = new AuthController();

authController.post('/register', auth.register);
