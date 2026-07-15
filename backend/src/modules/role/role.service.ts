import { Role  } from "./role.model";
import { RoleDTO } from "./role.types";
import { PERMISSIONS ,Permission} from "../../constants/permissions";
import { mapRole } from "./role.mapper";
import { WorkspaceMember } from "../workspaceMember/workspaceMember.model";
import { permission } from "node:process";

export const createNewRole = async(
    data:{
        name: string;
        permissions?: string[];
    },
    userId: string,
    workspaceId: string,
) : Promise<RoleDTO> => {
    const { name, permissions=[]} = data;

    // ✅ 1. Basic validation
    if(!workspaceId || !name){  
        throw new Error("Missing required fields");
    }

    // ✅ 2. Normaize role name
    const normalizedName = name.trim().toLowerCase();

    // ✅ 3. Validate permissions //here we check all recived permissions are present in our system defined permissions list if not then reject it
    const invalidPermissions = permissions.filter(
        (perm) => !PERMISSIONS.includes(perm as Permission)
    );

    if (invalidPermissions.length > 0) {
     throw new Error(`Invalid permissions: ${invalidPermissions.join(", ")}`);
    }
    
    // ✅ 4. Check user is workspace member
    const member = await WorkspaceMember.findOne({
        workspaceId,
        userId,
        status: "active",
    });

    if (!member) {
        throw new Error("User is not a member of the workspace");
    }

    // ✅ 5. Check user has "create_role" permission 
    // const hasPermissionOfRoleCreation = await Role.findOne({
    //     workspaceId,
    //     permissions: "create_role",
    // });
    // if (!hasPermissionOfRoleCreation) {
    //     throw new Error("User does not have permission to create roles");
    // }

    const hasPermissionOfRoleCreation = await Role.findById(member.roleId);

    if(!hasPermissionOfRoleCreation || !hasPermissionOfRoleCreation.permissions.includes("create_role")){
        throw new Error("User does not have permission to create roles");
    }

    //6. Check role uniqueness 
    const existingRole = await Role.findOne({
        workspaceId,
        name: normalizedName,
        isDeleted: false,
    });

    if (existingRole) {
        throw new Error("Role already exists");
    }

    // ✅ 5. Create role
    const newRole = await Role.create({ 
        workspaceId,
        name: normalizedName,
        permissions,
    });

    return mapRole(newRole);

}

export const getAllRolesInWorksapce = async(
    workspaceId : string,
    userId : string
) : Promise<RoleDTO[]> => {

    // ✅ 1. Check user is workspace member
    const  member = await WorkspaceMember.findOne({
        workspaceId,
        userId,
        status: "active",
    });

    if (!member) {
        throw new Error("User is not a member of the workspace");
    }

    // ✅ 2. Fetch roles to check permissions
    const rolesPermissions = await Role.findOne({
        _id: member.roleId,
        isDeleted: false,
    });

    if(!rolesPermissions || !rolesPermissions.permissions.includes("view_roles")){
        throw new Error("User does not have permission to view roles");
    }
    
    // ✅ 3. Fetch and return all non-deleted roles in the workspace

    const allRoles = await Role.find({
        workspaceId,
        isDeleted: false,
    });

    return allRoles.map(mapRole);

};


export const getRoleById = async (
  roleId: string,
  userId: string,
  workspaceId: string
): Promise<RoleDTO> => {

  // ✅ 1. Check user is workspace member
  const member = await WorkspaceMember.findOne({
    workspaceId,
    userId,
    status: "active",
  });

  if (!member) {
    throw new Error("User is not a member of the workspace");
  }

  // ✅ 2. Fetch user's role (for permission check)
  const role = await Role.findOne({
    _id: member.roleId,
    isDeleted: false,
  });

  if (!role || !role.permissions.includes("view_roles")) {
    throw new Error("User does not have permission to view roles");
  }

  // ✅ 3. Fetch requested role
  const roleData = await Role.findOne({
    _id: roleId,
    workspaceId,
    isDeleted: false,
  });

  if (!roleData) {
    throw new Error("Role not found");
  }

  // ✅ 4. Return mapped response
  return mapRole(roleData);
};


export const updateRole = async(
    roleId : string,
    data : {
        name?: string;
        permissions?: string[];
    },
    userId : string,
    workspaceId: string
) : Promise<RoleDTO> => {

    const {name, permissions=[]} = data;


    // ✅ 1. Normalize name
    let normalizedName;
    if (name) {
        normalizedName = name.trim().toLowerCase();
    }

    // ✅ 2. Validate permissions
    if(permissions && permissions.length > 0){
        const invalidPermissions = permissions?.filter(
            (perm) => !PERMISSIONS.includes(perm as Permission)
        );

        if (invalidPermissions && invalidPermissions.length > 0) {
            throw new Error(`Invalid permissions: ${invalidPermissions.join(", ")}`);
        }   
    }
    

    // ✅ 3. Check user is workspace member
    const member = await WorkspaceMember.findOne({
        workspaceId,    
        userId,
        status: "active",
    });

    if (!member) {  
        throw new Error("User is not a member of the workspace");
    }

    // ✅ 4. Fetch role to check permissions
    const rolesPermissions = await Role.findOne({
        _id: member.roleId,
        isDeleted: false,
    });

    if(!rolesPermissions || !rolesPermissions.permissions.includes("update_role")){
        throw new Error("User does not have permission to edit roles");
    }


    // ✅ 5. Check role exists and is not deleted
    const roleToUpdate = await Role.findOne({
        _id: roleId,
        workspaceId,
        isDeleted: false,
    });

    if (!roleToUpdate) {
        throw new Error("Role not found");
    }

     // ✅ Prevent system role edit
    if (roleToUpdate.isSystemRole) {
        throw new Error("System roles cannot be edited");
    }

    // ✅ 6. Name uniqueness check
    if (normalizedName) {
        const existing = await Role.findOne({
            workspaceId,
            name: normalizedName,
            isDeleted: false,
            _id: { $ne: roleId },
        });

        if (existing) {
            throw new Error("Role name already exists");
        }

        roleToUpdate.name = normalizedName;
    }

    // ✅ Update permissions
    if (permissions && permissions.length > 0) {
        roleToUpdate.permissions = permissions;
    }

    await roleToUpdate.save();

    return mapRole(roleToUpdate);
};


export const deleteRole = async(
    roleId : string,
    userId : string,
    workspaceId: string
): Promise<void> =>{
    // ✅ 1. Check user is workspace member
    const member = await WorkspaceMember.findOne({
        workspaceId,    
        userId,
        status: "active",
    });

    if (!member) {
        throw new Error("User is not a member of the workspace");
    }

    // ✅ 2. Fetch role to check permissions
    const rolesPermissions = await Role.findOne({
        _id: member.roleId,
        isDeleted: false,
    });

    if(!rolesPermissions || !rolesPermissions.permissions.includes("delete_role")){
        throw new Error("User does not have permission to delete roles");
    }

    // ✅ 3. Check role exists and is not deleted
    const roleToDelete = await Role.findOne({
        _id: roleId,
        workspaceId,
        isDeleted: false,
    });

    if (!roleToDelete) {
        throw new Error("Role not found");
    }
    
    if(roleToDelete.isSystemRole){
        throw new Error("System roles cannot be deleted");
    }

    // ✅ 4. Soft delete role
    roleToDelete.isDeleted = true;
    roleToDelete.deletedAt = new Date();

    await roleToDelete.save();
}
