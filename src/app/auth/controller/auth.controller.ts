import authService, {AuthService} from "../service/auth.service";
import { NextFunction, Request, Response } from "express";


export class AuthController{
    private authService: AuthService = authService;
    constructor() {

    }

    register = async(req: Request, res: Response, next: NextFunction)=> {
        try{
           if (!req.body || typeof req.body !== 'object') {
               res.status(400).json({
                   message: 'Request body is required',
                   success: false
               });
               return;
           }

           if (!req.body.userName || !req.body.email || !req.body.password) {
               res.status(400).json({
                   message: 'userName, email, and password are required',
                   success: false
               });
               return;
           }

           const user = await this.authService.register(req.body);
           res.status(201).json({
            message: 'User created successfully',
            success: true,
            data: user})

        }catch(error){
            next(error);
        }
    }
}