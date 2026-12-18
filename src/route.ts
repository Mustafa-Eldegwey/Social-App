import {Router} from "express";
import { authController } from "./app/auth/route";
import { userController } from "./app/user/route";

export const router = Router();

router.use('/auth', authController)
router.use('/users', userController)
