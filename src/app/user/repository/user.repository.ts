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
}

// singleton instance of UserRepository
export default new UserRepository();