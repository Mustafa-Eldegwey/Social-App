import { UserRepository } from "../repository/user.repository";
import { userNotExist } from "../errors";

export class UserService {
    private readonly userRepository: UserRepository;

    constructor(userRepository: UserRepository) {
        this.userRepository = userRepository;
    }

    getProfile = async (userId: string, requesterId?: string) => {
        const user = await this.userRepository.getOne({ _id: userId } as never);
        if (!user || user.isDeleted) throw userNotExist;
        if (user.isPrivate && requesterId !== userId && !user.followers?.some(id => id.toString() === requesterId)) {
            throw userNotExist;
        }
        const result = user.toObject() as unknown as Record<string, unknown>;
        delete result.password;
        delete result.email;
        return result;
    }

    updateProfile = async (userId: string, data: Record<string, unknown>) => {
        const allowed: Record<string, unknown> = {};
        for (const key of ['userName', 'bio', 'gender'] as const) if (data[key] !== undefined) allowed[key] = data[key];
        const user = await this.userRepository.update({ _id: userId } as never, allowed as never, { new: true });
        if (!user) throw userNotExist;
        const result = user.toObject() as unknown as Record<string, unknown>;
        delete result.password;
        return result;
    }

    updateSettings = async (userId: string, isPrivate: boolean) => {
        const user = await this.userRepository.update({ _id: userId } as never, { isPrivate } as never, { new: true });
        if (!user) throw userNotExist;
        return { isPrivate: user.isPrivate };
    }

    follow = async (userId: string, targetId: string) => {
        if (userId === targetId) throw userNotExist;
        const [user, target] = await Promise.all([
            this.userRepository.getOne({ _id: userId } as never),
            this.userRepository.getOne({ _id: targetId, isDeleted: { $ne: true } } as never)
        ]);
        if (!user || !target) throw userNotExist;
        await Promise.all([
            this.userRepository.update({ _id: userId } as never, { $addToSet: { following: target._id } } as never),
            this.userRepository.update({ _id: targetId } as never, { $addToSet: { followers: user._id } } as never)
        ]);
        return { following: true };
    }

    unfollow = async (userId: string, targetId: string) => {
        await Promise.all([
            this.userRepository.update({ _id: userId } as never, { $pull: { following: targetId } } as never),
            this.userRepository.update({ _id: targetId } as never, { $pull: { followers: userId } } as never)
        ]);
        return { following: false };
    }

    search = async (query: string) => this.userRepository.search(query);
    suggestions = async (userId: string) => this.userRepository.suggestions(userId);
}
