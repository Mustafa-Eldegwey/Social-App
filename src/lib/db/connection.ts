import mongoose from 'mongoose';
import { env } from '../config/env';

export async function connectDB() {
    if (!env.db.url) {
        throw new Error('DB_URL is not configured');
    }

    await mongoose.connect(env.db.url);
}