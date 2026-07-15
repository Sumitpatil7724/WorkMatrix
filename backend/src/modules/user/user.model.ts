import {Schema , model} from 'mongoose';
import { IUser } from './user.types';

const userSchema = new Schema<IUser>({
    fullName : {
        type : String,
        require : true,
        trim : true,
    },
    email : {
        type : String,
        require : true,
        unique : true,
        Lowercase : true,
        trim : true,
    },
    password : {
        type : String,
        require : true,
        minLenght : 6,
    },
    mobile : {
        type : String,
    },
    isEmailVerified : {
        type : Boolean,
        default : false,
    },

},{ timestamps: true });

export const User = model<IUser>("User",userSchema);