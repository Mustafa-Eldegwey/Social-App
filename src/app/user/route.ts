import { Router } from 'express';
import { authGuard } from '../../lib/auth/authGuard';
import { UserController } from './controller/user.controller';

export const userController = Router();
const user = new UserController();
userController.get('/search', authGuard, user.search);
userController.get('/suggestions', authGuard, user.suggestions);
userController.get('/:id', authGuard, user.getProfile);
userController.patch('/me', authGuard, user.updateProfile);
userController.patch('/settings', authGuard, user.settings);
userController.post('/:id/follow', authGuard, user.follow);
userController.delete('/:id/follow', authGuard, user.unfollow);
