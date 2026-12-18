import {Router} from "express";
import { authController } from "./app/auth/route";

export const router = Router();

router.use('/auth', authController)