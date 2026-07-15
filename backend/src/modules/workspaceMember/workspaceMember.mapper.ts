import { WorkspaceMemberDTO, IWorkspaceMember } from "./workspaceMember.types";

export const mapWorkspaceMember = (
    member: IWorkspaceMember
): WorkspaceMemberDTO => ({
    _id: member._id.toString(),
    workspaceId: member.workspaceId.toString(),
    userId: member.userId.toString(),
    roleId: member.roleId.toString(),
    status: member.status,
    invitedBy: member.invitedBy?.toString(),
    invitedAt: member.invitedAt,
    joinedAt: member.joinedAt,
    createdAt: member.createdAt,
    updatedAt: member.updatedAt,
});