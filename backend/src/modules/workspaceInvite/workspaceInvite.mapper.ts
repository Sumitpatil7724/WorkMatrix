import {WorkspaceInviteDTO, IWorkspaceInvite} from "./workspaceInvite.types";

export const mapWorkspaceInvite = (invite : IWorkspaceInvite) : WorkspaceInviteDTO => ({
    _id: invite._id.toString(),
    workspaceId: invite.workspaceId.toString(),
    email: invite.email,
    roleId: invite.roleId.toString(),
    status: invite.status,
    invitedBy: invite.invitedBy.toString(),
    token: invite.token,
    expiresAt: invite.expiresAt,
    acceptedAt: invite.acceptedAt,
    createdAt: invite.createdAt,
    updatedAt: invite.updatedAt,
});