import mongoose from "mongoose";
import {createApp} from "./app";
import http from "http";
import { connectDB } from "./lib/db/connection";

const app = createApp();

const server = http.createServer(app);

async function startServer() {
    await connectDB();
    server.listen(3000, () => {
        console.log("Server is running on port 3000");
    });
}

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
