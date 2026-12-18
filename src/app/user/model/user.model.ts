import {HydratedDocument, model, Schema} from 'mongoose';
import {Provider, Gender} from '../../auth/enum';
import {IUser} from '../interface/user.interface';


export type UserDocument = HydratedDocument<IUser>;

const schema = new Schema<IUser>({
    userName:{
        type: String,
        required: true,
        trim: true,
        minlength: 2,
        maxlength: 20
    },
    email: {
        type: String,
        required: true,
        trim: true,
        minlength: 5,
        lowercase: true,
    },
    password: {
        type: String,
        required: function (this){
            return this.provider === Provider.LOCAL;
        },
        trim: true,
    },
    provider: {
        type: Number,
        default: Provider.LOCAL,
        enum: Provider
    },
    gender: {
        type: Number,
        default: Gender.MALE,
        enum: Gender
    },
    isVerified: { type: Boolean, default: false },
    isDeleted: { type: Boolean, default: false },
    twoStepVerification: { type: Boolean, default: false },
    isPrivate: { type: Boolean, default: false },
    followers: [{ type: Schema.Types.ObjectId, ref: 'User' }],
    following: [{ type: Schema.Types.ObjectId, ref: 'User' }],
    bio: { type: String, trim: true, maxlength: 300 }
});

export const User = model('User', schema);
