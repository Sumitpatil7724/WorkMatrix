import {Schema ,model} from 'mongoose';
import { IWorkspaceInvite } from './workspaceInvite.types';

const workspaceInviteSchema =  new Schema<IWorkspaceInvite>({
    workspaceId : {
        type : Schema.Types.ObjectId,
        ref : "Workspace",
        required : true,
    },
    email : {
        type : String,
        required : true,
        trim : true,
    },
    roleId : {
        type : Schema.Types.ObjectId,
        ref : "Role",
        required : true,
    },
    status : {
        type : String,
        enum : ["pending", "accepted", "rejected", "expired", "cancelled"],
        required : true,
    },
    invitedBy : {
        type : Schema.Types.ObjectId,
        ref : "User",
        required : true,
    },
    token : {
        type : String,
        required : true,
        unique : true,
    },
    expiresAt : {
        type : Date,
        required : true,
    },
    acceptedAt : {
        type : Date,
        default : null,
    }
}, { timestamps: true });

export const WorkspaceInvite = model<IWorkspaceInvite>("WorkspaceInvite",workspaceInviteSchema);