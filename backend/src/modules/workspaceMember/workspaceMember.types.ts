import { Document } from "mongoose";
import { Types } from "mongoose";

export interface IWorkspaceMember extends Document {
    workspaceId : Types.ObjectId; // workspaceId
    userId : Types.ObjectId;      // userId
    roleId : Types.ObjectId;      // roleId
    status : "active" | "left" | "removed"; // membership status
    invitedBy? : Types.ObjectId; // userId of the inviter
    invitedAt?: Date;
    joinedAt?: Date;
    createdAt: Date;
    updatedAt: Date;
}


//this is the shape we expose to the outside world (API response)
export type WorkspaceMemberDTO = {
    _id: string;
    workspaceId: string;
    userId: string;
    roleId: string;
    status: "active" | "left" | "removed";
    invitedBy?: string;
    invitedAt?: Date;
    joinedAt?: Date;
    createdAt: Date;
    updatedAt: Date;

};

export type WorkspaceMemberDetailsDTO = WorkspaceMemberDTO & {
    roleName: string;
    permissions: string[];
};