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
    }
});

export const User = model('User', schema);