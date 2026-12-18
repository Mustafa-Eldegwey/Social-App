import mongoose from "mongoose";
import {createApp} from "./app";
import http from "http";
import { connectDB } from "./lib/db/connection";
import { env } from "./lib/config/env";

const app = createApp();

const server = http.createServer(app);

async function startServer() {
    await connectDB();
    server.listen(env.port, () => {
        console.log(`Server is running on port ${env.port}`);
    });
}

server.on("error", (error: NodeJS.ErrnoException) => {
    if (error.code === "EADDRINUSE") {
        console.error(`Port ${env.port} is already in use. Stop the other server or set a different PORT in .env.`);
    } else {
        console.error("Server failed to listen:", error);
    }
    process.exit(1);
});

startServer().catch((error) => {
    console.error("Failed to start server:", error);
    process.exit(1);
});

async function shutdown(){
    await mongoose.disconnect();
    server.close();
    process.exit(0);

    
}
process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
