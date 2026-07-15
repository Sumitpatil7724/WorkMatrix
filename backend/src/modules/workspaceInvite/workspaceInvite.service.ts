import { WorkspaceInvite } from "./workspaceInvitey.model";
import { Workspace } from "../workspace/workspace.model";
import { WorkspaceMember} from "../workspaceMember/workspaceMember.model";
import { WorkspaceInviteDTO,VerifyInviteDTO } from "./workspaceInvite.types";
import { Permission } from "../../constants/permissions";
import { Role } from "../role/role.model";
import { mapWorkspaceInvite } from "./workspaceInvite.mapper";
import { User } from "../user/user.model";
import crypto from "crypto";
import {sendEmail} from "../../services/mail.service";
import mongoose from "mongoose";

export const listInvitedMembers = async(
    workspaceId : string,
    userId : string,
) : Promise<WorkspaceInviteDTO[]> => {

    // ✅ 1. Check if workspace exists
    const workspace = await Workspace.findById(workspaceId);
    if (!workspace) {
        throw new Error("Workspace not found");
    }

    // ✅ 2. Check user is workspace member
    const member = await WorkspaceMember.findOne({
        workspaceId,
        userId,
        status: "active",           
    })

    if (!member) {
        throw new Error("User is not a member of the workspace");
    }

    // ✅ 3. Check user has "view_invited_members" permission
    const rolePermissions = await Role.findOne({
        _id: member.roleId,
        isDeleted: false,
    });

    if(!rolePermissions || !rolePermissions.permissions.includes("view_invited_members")){
        throw new Error("User does not have permission to view invites");
    }

    // ✅ 4. Fetch and return all invites for the workspace
    const invites = await WorkspaceInvite.find({workspaceId}).sort({ createdAt: -1 });

    return invites.map(mapWorkspaceInvite);
};


export const sendWorkspaceInvite = async(
    workspaceId : string,
    email : string,
    roleId : string,
    invitedBy : string,
) : Promise<WorkspaceInviteDTO> => {

    const normalizedEmail = email.trim().toLowerCase();

    if (!normalizedEmail || !roleId) {
        throw new Error("Email and roleId are required");
    }


    // ✅ 1. Check if workspace exists
    const workspace = await Workspace.findById(workspaceId);
    if (!workspace) {
        throw new Error("Workspace not found");
    }

    // ✅ 2. Check current Admin user is workspace member
    const member = await WorkspaceMember.findOne({
        workspaceId,
        userId: invitedBy,
        status: "active",           
    });

    if (!member) {
        throw new Error("User is not a member of the workspace");
    }

    // ✅ 3. Check user has "invite_member" permission
    const rolePermissions = await Role.findOne({
        _id: member.roleId,
        isDeleted: false,
    });

    if(!rolePermissions || !rolePermissions.permissions.includes("invite_member")){
        throw new Error("User does not have permission to invite members");
    }

    const roleToAssign = await Role.findOne({
        _id: roleId,
        workspaceId,
        isDeleted: false
    });

    if (!roleToAssign) {
        throw new Error("Invalid role selected");
    }

 
    // ✅ 4. Check invited memeber is already part of the workspace
    const existingMember = await User.findOne({
        email: normalizedEmail,
    });

    if (existingMember) {
        const isAlreadyMember = await WorkspaceMember.findOne({
            workspaceId,
            userId: existingMember._id,
            status: "active",
        });
        if (isAlreadyMember) {
            throw new Error("User is already a member of the workspace");
        }
    }

    // ✅ 5. Check if an invite already exists for the email in the workspace
    const existingInvite = await WorkspaceInvite.findOne({
        workspaceId,
        email: normalizedEmail,
        status: "pending",
    });
    if (existingInvite) {
        throw new Error("An invite has already been sent to this email");

    }

    // ✅ 6. generate unique token for the invite
    const token = crypto.randomBytes(32).toString("hex");

    // ✅ 7. Create expiry date for the invite (e.g., 7 days from now)
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days

    // ✅ 8. Create the invite
    const newInvite = await WorkspaceInvite.create({
        workspaceId,
        email: normalizedEmail,
        roleId,
        status: "pending",
        invitedBy,
        token,
        expiresAt,
    });

    try {
        await sendEmail(
            normalizedEmail,
            workspace.companyName,
            token
        );
    } catch (error) {
        console.error("Failed to send invite email", error);
    }

    return mapWorkspaceInvite(newInvite);
};



export const verifyWorkspaceInviteToken = async(
    token : string,
) : Promise<VerifyInviteDTO> => {

    // ✅ 1. Find the invite by token and check expiry
    const invite = await WorkspaceInvite.findOne({ token, status: "pending" });
    if (!invite || Date.now() > invite.expiresAt.getTime()) {
        throw new Error("Invalid or expired invite token");
    }

    // ✅ 2. Fetch workspace and role details
    const workspace = await Workspace.findById(invite.workspaceId);
    const role = await Role.findById(invite.roleId);

    if (!workspace || !role) {
        throw new Error("Workspace or role not found");
    }

    return {
        valid: true,
        workspaceName: workspace.companyName,
        roleName: role.name,
    };
};



export const acceptWorkspaceInvite = async(
    token : string,
    userId : string,
) : Promise<void> => {

    const session = await mongoose.startSession();
    session.startTransaction();

    try{
        // ✅ 1. verify user email with current logined in users email
        const user = await User.findById(userId).session(session);
        if(!user){
            throw new Error("User not found");
        }

        // ✅ 2. Find the invite by token and check expiry
        const invite= await WorkspaceInvite.findOne({
            email: user.email,
            token,
            status: "pending",
        }).session(session);
        
        if (!invite || Date.now() > invite.expiresAt.getTime() ) {
            throw new Error("Invalid or expired invite");
        }

        //NOT REQUIRED
        // //✅ 3. Check logged in user email and invited email are same
        // if (user.email !== invite.email) {
        //     throw new Error("User email does not match the invited email");
        // }

        // ✅ 3. Check if the user is already a member of the workspace
        const existingMember = await WorkspaceMember.findOne({
            workspaceId: invite.workspaceId,
            userId,
            status: "active",
        }).session(session);

        if (existingMember) {
            throw new Error("User is already a member of the workspace");
        }

        // ✅ 4. Check Role is valid and not deleted
        const role = await Role.findOne({
            _id: invite.roleId,
            workspaceId: invite.workspaceId,
            isDeleted: false,
        }).session(session);

        if (!role) {
            throw new Error("Role is invalid or has been deleted");
        }


        // ✅ 5. Create a new workspace member entry for the user
        await WorkspaceMember.create(
            [{
            userId,
            workspaceId: invite.workspaceId,
            roleId: role._id,
            status: "active",
            invitedBy: invite.invitedBy,
            invitedAt: invite.createdAt,
            joinedAt: new Date(),
        }], { session });

        // ✅ 6. Update the invite status to "accepted"
        invite.status = "accepted";
        await invite.save({ session });

        await session.commitTransaction();

    }catch (error) {
        await session.abortTransaction();
        // session.endSession();
        throw error;
    }finally{
        await session.endSession();
    }
}


export const cancelWorkspaceInvite = async(
    inviteId : string,
    userId : string,
) : Promise<void> => {
  
    //Dont do this setep first because 
    // ✅ 1. Find the user workspace member
    //Suppose:
    // User = Dhruv

    // Workspace A → Member
    // Workspace B → Member
    // Workspace C → Member

    // Which workspace membership will MongoDB return?
   
    // ✅ 2. check userId has permission to cancel the invite
    // might belong to another workspace.

    // Example:
    // Workspace A
    // Role = Owner

    // Workspace B
    // Role = Member

    // If MongoDB returns Workspace A membership first:
    // Owner permissions
    // Now Dhruv can cancel invites in Workspace B.
    

    // ✅ 1. Find the invite by inviteId and check if the user is the inviter
    const invite = await WorkspaceInvite.findById(inviteId);

    if (!invite) {
        throw new Error("Invite not found or already processed");
    }

    if(invite.status !== "pending"){
        throw new Error("Only pending invites can be cancelled");
    }

    //2. Check member is part of the workspace and has permission to cancel invites
    const member = await WorkspaceMember.findOne({
        workspaceId: invite.workspaceId,
        userId,
        status: "active", 
    })

    if (!member) {
        throw new Error("User is not a member of the workspace");
    }

    const rolePermissions = await Role.findOne({
        _id: member.roleId,
        isDeleted: false,
    });

    if(!rolePermissions || !rolePermissions.permissions.includes("cancel_invite")){
        throw new Error("User does not have permission to cancel invites");
    }

    // ✅ 3. Update the invite status to "cancelled"
    invite.status = "cancelled";
    await invite.save();
}


export const rejectWorkspaceInvite = async(
    token : string,
    userId : string,
) : Promise<void> => {

    // ✅ 1. verify user email with current logined in users email
    const user = await User.findById(userId);
    if(!user){
        throw new Error("User not found");
    }

    // ✅ 2. Find the invite by token and check expiry with user email
    const invite = await WorkspaceInvite.findOne({
        email : user.email,
        token,
        status: "pending",
    });

    if(!invite){
        throw new Error("Invite not found or already processed");
    }

    if (Date.now() > invite.expiresAt.getTime()) {
          invite.status = "expired";
          await invite.save();
          throw new Error("Invite has expired");
    }

    // ✅ 3. Update the invite status to "rejected"
    invite.status = "rejected";
    await invite.save();

}


export const resendWorkspaceInvite = async(
    inviteId : string,
    userId : string,
) : Promise<void> => {

  
    //1. Find the invite by inviteId and check if the user is the inviter
    const invite = await WorkspaceInvite.findById(inviteId);

    if (!invite) {
        throw new Error("Invite not found or already processed");
    }

    if(invite.status === "cancelled" || invite.status === "accepted" ){
        throw new Error("Invite cannot be resent");
    }

    //2. Check member is part of the workspace
    const member = await WorkspaceMember.findOne({
        workspaceId: invite.workspaceId,
        userId,
        status: "active", 
    })

    if (!member) {
        throw new Error("User is not a member of the workspace");
    }

    //3. Check userId has permission to resend the invite
    const rolePermissions = await Role.findOne({
        _id: member.roleId,
        isDeleted: false,
    });

    if(!rolePermissions || !rolePermissions.permissions.includes("resend_invite")){
        throw new Error("User does not have permission to resend invites");
    }

    //4. Generate a new token 
    const newToken = crypto.randomBytes(32).toString("hex");

    //5. Update the invite with new token and expiry date
    const newExpiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days

    invite.token = newToken;
    invite.expiresAt = newExpiresAt;
    invite.status = "pending"; // Reset status to pending if it was expired or rejected
    await invite.save();

    try{
        //6. Send the invite email
        await sendEmail(
            invite.email,
            (await Workspace.findById(invite.workspaceId))?.companyName || "Workspace",
            newToken
        );
    }catch (error) {
        console.error("Failed to resend invite email", error);
    }
    
}





