import { Document } from "mongoose";
import { Types } from "mongoose";

export interface IWorkspaceInvite extends Document {
    workspaceId : Types.ObjectId; // workspaceId
    email: string; // email of the invitee
    roleId : Types.ObjectId;      // roleId
    status : "pending" | "accepted" | "rejected" | "expired" | "cancelled"; // invite status
    invitedBy : Types.ObjectId; // userId of the inviter
    token: string; // unique token for accepting the invite
    expiresAt: Date; // when the invite expire
    acceptedAt?: Date; // when the invite was accepted
    createdAt: Date;
    updatedAt: Date;
}


export type WorkspaceInviteDTO = {
    _id: string;
    workspaceId: string;
    email: string;
    roleId: string;
    status: "pending" | "accepted" | "rejected" | "expired" | "cancelled";
    invitedBy: string;
    token: string;
    expiresAt: Date;
    acceptedAt?: Date;
    createdAt: Date;
    updatedAt: Date;
};

export interface VerifyInviteDTO {
    valid: boolean;
    workspaceName: string;
    roleName: string;
}
