import {IRole, RoleDTO} from './role.types';

export const mapRole = (role : IRole) : RoleDTO => ({
    _id: role._id.toString(),
    workspaceId: role.workspaceId.toString(),
    name: role.name,
    permissions: role.permissions,
    isSystemRole: role.isSystemRole,
    createdAt: role.createdAt,
});