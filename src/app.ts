import express from "express";
import {router} from "./route";

export function createApp(){
    const app = express();
    app.use(express.json());
    app.use('/api', router);
    app.use((error: unknown, _req: express.Request, res: express.Response, next: express.NextFunction) => {
        if (error instanceof SyntaxError) {
            res.status(400).json({
                message: 'Invalid JSON request body',
                success: false
            });
            return;
        }

        next(error);
    });
    return app;
}