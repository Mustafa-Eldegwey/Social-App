import authService, {AuthService} from "../service/auth.service";
import { NextFunction, Request, Response } from "express";
import { setCookies } from "../utils";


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
           const data = user.toObject() as unknown as Record<string, unknown>;
           delete data.password;
           res.status(201).json({
            message: 'User created successfully',
            success: true,
            data})

        }catch(error){
            next(error);
        }
    }

    private run = (fn: (req: Request, res: Response) => Promise<unknown>) => async (req: Request, res: Response, next: NextFunction) => {
        try { await fn(req, res); } catch (error) { next(error); }
    }
    verifyAccount = this.run(async (req, res) => {
        const user = await this.authService.verifyAccount(req.body);
        const data = user?.toObject() as Record<string, unknown> | undefined;
        if (data) delete data.password;
        res.json({ success: true, data });
    });
    sendOtp = this.run(async (req, res) => { await this.authService.sendOtp(req.body); res.json({ success: true, message: 'OTP sent' }); });
    login = this.run(async (req, res) => {
        const data = await this.authService.login(req.body);
        setCookies(res, data.accessToken, data.refreshToken);
        res.json({ success: true, data });
    });
    google = this.run(async (req, res) => {
        const data = await this.authService.loginWithCGoogle(req.body.idToken);
        setCookies(res, data.accessToken, data.refreshToken);
        res.json({ success: true, data });
    });
    refresh = this.run(async (req, res) => {
        const cookie = req.headers.cookie?.split(';').map(value => value.trim()).find(value => value.startsWith('refresh_token='))?.slice('refresh_token='.length);
        const token = req.body?.refreshToken || (req as Request & { cookies?: { refresh_token?: string } }).cookies?.refresh_token || cookie;
        if (!token) { res.status(400).json({ success: false, message: 'Refresh token is required' }); return; }
        const data = await this.authService.refreshTokenFn(token);
        setCookies(res, data.accessToken, data.refreshToken);
        res.json({ success: true, data });
    });
    logout = this.run(async (req, res) => {
        const access = (req as Request & { cookies?: { access_token?: string } }).cookies?.access_token || req.headers.authorization?.replace(/^Bearer\s+/i, '') || '';
        const cookie = req.headers.cookie?.split(';').map(value => value.trim()).find(value => value.startsWith('refresh_token='))?.slice('refresh_token='.length);
        const refresh = req.body?.refreshToken || (req as Request & { cookies?: { refresh_token?: string } }).cookies?.refresh_token || cookie;
        await this.authService.logout(access, refresh);
        res.clearCookie('access_token'); res.clearCookie('refresh_token', { path: '/api/auth' });
        res.json({ success: true, message: 'Logged out' });
    });
    passwordReset = this.run(async (req, res) => { await this.authService.resetPassword(req.body.email); res.json({ success: true, message: 'OTP sent' }); });
    confirmPasswordReset = this.run(async (req, res) => {
        if (!req.body?.email || !req.body?.code || !req.body?.password) { res.status(400).json({ success: false, message: 'email, code, and password are required' }); return; }
        await this.authService.confirmPasswordReset(req.body.email, req.body.code, req.body.password);
        res.json({ success: true, message: 'Password updated' });
    });
}
