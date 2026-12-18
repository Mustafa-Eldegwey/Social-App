import { NextFunction, Request, Response } from "express";
import userRepository from "../repository/user.repository";
import { UserService } from "../service/user.service";

export class UserController {
    private readonly userService = new UserService(userRepository);

    private getUserId(req: Request) {
        const userId = req.user?.id ?? req.user?._id;
        if (!userId) throw new Error('Authenticated user id is missing');
        return userId.toString();
    }

    getProfile = async (req: Request, res: Response, next: NextFunction) => {
        try { res.json({ success: true, data: await this.userService.getProfile(String(req.params.id), req.user?.id?.toString()) }); }
        catch (error) { next(error); }
    }
    updateProfile = async (req: Request, res: Response, next: NextFunction) => {
        try { res.json({ success: true, data: await this.userService.updateProfile(this.getUserId(req), req.body) }); }
        catch (error) { next(error); }
    }
    settings = async (req: Request, res: Response, next: NextFunction) => {
        try {
            if (typeof req.body?.isPrivate !== 'boolean') { res.status(400).json({ success: false, message: 'isPrivate must be a boolean' }); return; }
            res.json({ success: true, data: await this.userService.updateSettings(this.getUserId(req), req.body.isPrivate) });
        } catch (error) { next(error); }
    }
    follow = async (req: Request, res: Response, next: NextFunction) => {
        try { res.json({ success: true, data: await this.userService.follow(this.getUserId(req), String(req.params.id)) }); }
        catch (error) { next(error); }
    }
    unfollow = async (req: Request, res: Response, next: NextFunction) => {
        try { res.json({ success: true, data: await this.userService.unfollow(this.getUserId(req), String(req.params.id)) }); }
        catch (error) { next(error); }
    }
    search = async (req: Request, res: Response, next: NextFunction) => {
        try { res.json({ success: true, data: await this.userService.search(String(req.query.q ?? '')) }); }
        catch (error) { next(error); }
    }
    suggestions = async (req: Request, res: Response, next: NextFunction) => {
        try { res.json({ success: true, data: await this.userService.suggestions(this.getUserId(req)) }); }
        catch (error) { next(error); }
    }
}
