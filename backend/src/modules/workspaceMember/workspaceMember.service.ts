import { WorkspaceMemberDTO,WorkspaceMemberDetailsDTO } from './workspaceMember.types';
import { WorkspaceMember } from './workspaceMember.model';
import { Role } from '../role/role.model';
import { mapWorkspaceMember } from './workspaceMember.mapper';
import { Workspace } from '../workspace/workspace.model';
import mongoose from 'mongoose';

export const getWorkspaceMembers = async (
    workspaceId: string,
    userId: string
): Promise<WorkspaceMemberDTO[]> => {

    const workspace = await Workspace.findById(workspaceId);

    if (!workspace) {
        throw new Error("Workspace not found");
    }

    const member = await WorkspaceMember.findOne({
        workspaceId,
        userId,
        status: "active",           
    })

    if (!member) {
        throw new Error("User is not a member of the workspace");
    }

    // ✅ 3. Check user has "view_members" permission
    const rolePermissions = await Role.findOne({
        _id: member.roleId,
        isDeleted: false,
    });

    if(!rolePermissions || !rolePermissions.permissions.includes("view_workspace_members")){
        throw new Error("User does not have permission to view members");
    }

    const members = await WorkspaceMember.find({
        workspaceId,
        status:"active"
    })

    return members.map((mapWorkspaceMember));
}


export const getWorkspaceMemberById = async (
    workspaceId: string,
    memberId: string,
    userId: string
): Promise<WorkspaceMemberDetailsDTO> => {

    //workspace existence check
    const workspace = await Workspace.findById(workspaceId);

    if (!workspace) {
        throw new Error("Workspace not found");
    }

    //logged user membership check
    const member = await WorkspaceMember.findOne({
        _id:workspaceId,
        userId,
        status: "active",           
    })

    if (!member) {
        throw new Error("User is not a member of the workspace");
    }

    //permission check
    const rolePermissions = await Role.findOne({
        _id: member.roleId,
        isDeleted: false,
    });

    if(!rolePermissions || !rolePermissions.permissions.includes("view_workspace_members")){
        throw new Error("User does not have permission to view members");
    }


    //find member by id
    const memberDetails = await WorkspaceMember.findOne({
        _id: memberId,
        workspaceId,
        status: "active"
    });

    if (!memberDetails) {
        throw new Error("Member not found");
    }



  return {
    ...mapWorkspaceMember(memberDetails),
    roleName: rolePermissions.name,
    permissions: rolePermissions.permissions,
 };
}


export const updateWorkspaceMemberRole = async (
    workspaceId: string,
    memberId: string,
    roleId: string,
    userId: string
): Promise<WorkspaceMemberDetailsDTO> => {

    //check given values are valid
    if (!roleId) {
         throw new Error("RoleId is required");
    }

    //workspace existence check
    const workspace = await Workspace.findById(workspaceId);

    if (!workspace) {
        throw new Error("Workspace not found");
    }

    //Verify logged-in user is workspace member
    const member = await WorkspaceMember.findOne({
        workspaceId,
        userId,
        status: "active",           
    })

    if (!member) {
        throw new Error("User is not a member of the workspace");
    }


    //permission check
    const rolePermissions = await Role.findOne({
        _id: member.roleId,
        isDeleted: false,
    });

    if(!rolePermissions || !rolePermissions.permissions.includes("manage_members_role")){
        throw new Error("User does not have permission to update members");
    }

    
    //Find member whose role will change
    const targetMember = await WorkspaceMember.findOne({
        _id: memberId,
        workspaceId,
        status: "active"
    });

    if (!targetMember) {
        throw new Error("Member not found");
    }

    //check role you chges is not an admin 
    if (targetMember.userId.toString() === userId) {
         throw new Error("You cannot change your own role");
    }

    
    //Check if the new role exists and belongs to the same workspace
    const newRole = await Role.findOne({
        _id: roleId,
        workspaceId,
        isDeleted: false,
    });

    if (!newRole) {
        throw new Error("Role not found or does not belong to the workspace");
    }

    if (targetMember.roleId.toString() === roleId) {
       throw new Error("Member already has this role");
    }

    if (newRole.name === "owner") {
        throw new Error("Owner role cannot be assigned");
    }

    targetMember.roleId = newRole._id;

    await targetMember.save();

    // const updatedRole = await Role.findById(targetMember.roleId);

    // if (!updatedRole) {
    //     throw new Error("Role not found");
    // }

    // return mapWorkspaceMember(targetMember, updatedRole);

     return {
    ...mapWorkspaceMember(targetMember),
    roleName: newRole.name,
    permissions: newRole.permissions,
 };

}

export const removeWorkspaceMember = async (
    workspaceId: string,
    memberId: string,
    userId: string
): Promise<void> => {

    //workspace existence check
    const workspace = await Workspace.findById(workspaceId);

    if (!workspace) {
        throw new Error("Workspace not found");
    }

    //Verify logged-in user is workspace member
    const member = await WorkspaceMember.findOne({
        workspaceId,
        userId,
        status: "active",           
    })

    if (!member) {
        throw new Error("User is not a member of the workspace");
    }

    //permission check
    const rolePermissions = await Role.findOne({
        _id: member.roleId,
        isDeleted: false,
    });

    if(!rolePermissions || !rolePermissions.permissions.includes("remove_member")){
        throw new Error("User does not have permission to remove members");
    }

    //Find member to be removed
    const targetMember = await WorkspaceMember.findOne({
        _id: memberId,
        workspaceId,
        status: "active"
    });

    if (!targetMember) {
        throw new Error("Member not found");
    }

    if (targetMember.userId.toString() === userId) {
        throw new Error("You cannot remove yourself");
    }

    //check role you chges is not an admin
    const targetRole = await Role.findOne({
        _id: targetMember.roleId,
        workspaceId,
        isDeleted: false,
    });

    if (!targetRole) {
        throw new Error("Role not found");
    }

    if (targetRole.name === "owner") {
        throw new Error("Owner cannot be removed");
    }

    //remove member
    targetMember.status = "removed";
    await targetMember.save();
}

export const leaveWorkspace = async (
    workspaceId: string,
    userId: string
): Promise<void> => {
   
    //workspace existence check
    const workspace = await Workspace.findById(workspaceId);

    if (!workspace) {
        throw new Error("Workspace not found");
    }

    //Verify logged-in user is workspace member
    const member = await WorkspaceMember.findOne({
        workspaceId,
        userId,
        status: "active",
    });

    if (!member) {
        throw new Error("User is not a member of the workspace");
    }

    //get current user's role
    const role = await Role.findOne({
        _id: member.roleId,
        workspaceId,
        isDeleted: false
    });

    if (!role) {
        throw new Error("Role not found");
    }

    if (role.name === "owner") {
        throw new Error(
            "Owner cannot leave the workspace. Transfer ownership first."
        );
    }

    member.status = "left";

    await member.save();
}

//transfer ownership of workspace

export const transferWorkspaceOwnership = async (
    workspaceId: string,
    newOwnerId: string,
    currentOwnerId: string
): Promise<void> => {

    const session = await mongoose.startSession();
    session.startTransaction();

    try {

        // ✅ 1. Workspace exists
        const workspace = await Workspace.findById(workspaceId).session(session);

        if (!workspace) {
            throw new Error("Workspace not found");
        }

        // ✅ 2. Logged in user membership
        const currentOwnerMember = await WorkspaceMember.findOne({
            workspaceId,
            userId: currentOwnerId,
            status: "active",
        }).session(session);

        if (!currentOwnerMember) {
            throw new Error("Current user is not a workspace member");
        }

        // ✅ 3. Verify current user is owner
        const currentOwnerRole = await Role.findOne({
            _id: currentOwnerMember.roleId,
            workspaceId,
            isDeleted: false,
        }).session(session);

        if (!currentOwnerRole || currentOwnerRole.name !== "owner") {
            throw new Error("Only workspace owner can transfer ownership");
        }

        // ✅ 4. Cannot transfer to self
        if (newOwnerId === currentOwnerId) {
            throw new Error("Cannot transfer ownership to yourself");
        }

        // ✅ 5. Find target member
        const newOwnerMember = await WorkspaceMember.findOne({
            workspaceId,
            userId: newOwnerId,
            status: "active",
        }).session(session);

        if (!newOwnerMember) {
            throw new Error("Target member not found");
        }

        // ✅ 6. Find Owner role
        const ownerRole = await Role.findOne({
            workspaceId,
            name: "owner",
            isDeleted: false,
        }).session(session);

        if (!ownerRole) {
            throw new Error("Owner role not found");
        }

        // ✅ 7. Find Admin role (old owner becomes admin)
        const adminRole = await Role.findOne({
            workspaceId,
            name: "admin",
            isDeleted: false,
        }).session(session);

        if (!adminRole) {
            throw new Error("Admin role not found");
        }

        // ✅ 8. Update target member -> Owner
        newOwnerMember.roleId = ownerRole._id;
        await newOwnerMember.save({ session });

        // ✅ 9. Update current owner -> Admin
        currentOwnerMember.roleId = adminRole._id;
        await currentOwnerMember.save({ session });

        await session.commitTransaction();

    } catch (error) {

        await session.abortTransaction();
        throw error;

    } finally {

        await session.endSession();

    }

};