import { model, Schema } from "mongoose";
import { IWorkspaceMember } from "./workspaceMember.types";


const workspaceMemberSchema = new Schema<IWorkspaceMember>({
    workspaceId : {
        type : Schema.Types.ObjectId,
        ref : "Workspace",
        required : true,
    },
    userId : {
        type : Schema.Types.ObjectId,
        ref : "User",
        required : true,
    },
    roleId : {
        type : Schema.Types.ObjectId,
        ref : "Role",
        required : true,
    },
    status : {
        type : String,
        enum : ["active", "left", "removed"],
        required : true,
    },
    /*  pending = invited not accepted
        active = joined
        rejected = invite declined
        removed = kicked / deactivated
    */ 
    invitedBy : {
        type : Schema.Types.ObjectId,
        ref : "User",
        default : null,
    },
    invitedAt : {
        type : Date,
        default : null,
    },
    joinedAt : {
        type : Date,
        default : null,
    }
}, { timestamps: true });

// ✅ ADD THIS HERE
workspaceMemberSchema.index(
  { workspaceId: 1, userId: 1 },
  { unique: true }
);


export const WorkspaceMember = model<IWorkspaceMember>("WorkspaceMember",workspaceMemberSchema);