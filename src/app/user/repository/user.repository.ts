import { IUser } from "../interface/user.interface";
import { User, UserDocument } from "../model/user.model";
import { AbstractRepository } from "../../../lib/db/abstract.repository";
import { HydratedDocument } from "mongoose";

export class UserRepository extends AbstractRepository<IUser> {

    constructor() {
        super(User);
    }

    async findByEmail(email: string): Promise<UserDocument| null>{
        return this.getOne({ email });
    }

    async findbyEmail(email: string) {
        return this.findByEmail(email);
    }

    async search(query: string, limit = 20) {
        const safeQuery = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        return User.find({ isDeleted: { $ne: true }, userName: { $regex: safeQuery, $options: 'i' } })
            .select('-password -email -__v').limit(limit);
    }

    async suggestions(userId: string, limit = 20) {
        return User.find({ _id: { $ne: userId }, isDeleted: { $ne: true } })
            .select('-password -email -__v').limit(limit);
    }
}

// singleton instance of UserRepository
export default new UserRepository();
