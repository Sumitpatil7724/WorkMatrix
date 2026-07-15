import { Response } from "express";
import { AuthRequest } from "../../middleware/auth.middleware";
import {
    getWorkspaceMembers,
    getWorkspaceMemberById,
    updateWorkspaceMemberRole,
    removeWorkspaceMember,
    leaveWorkspace,
    transferWorkspaceOwnership,
} from "./workspaceMember.service";

// =========================================
// Get All Workspace Members
// =========================================
export const getWorkspaceMembersController = async (
    req: AuthRequest,
    res: Response
) => {
    try {
        const workspaceId = req.params.workspaceId as string;

        const members = await getWorkspaceMembers(
            workspaceId,
            req.userId!
        );

        res.status(200).json({
            success: true,
            data: members,
        });
    } catch (error: any) {
        res.status(500).json({
            success: false,
            message:
                error.message || "Failed to fetch workspace members",
        });
    }
};

// =========================================
// Get Member By Id
// =========================================
export const getWorkspaceMemberByIdController = async (
    req: AuthRequest,
    res: Response
) => {
    try {
        const workspaceId = req.params.workspaceId as string;
        const memberId = req.params.memberId as string;

        const member = await getWorkspaceMemberById(
            workspaceId,
            memberId,
            req.userId!
        );

        res.status(200).json({
            success: true,
            data: member,
        });
    } catch (error: any) {
        res.status(500).json({
            success: false,
            message:
                error.message || "Failed to fetch workspace member",
        });
    }
};

// =========================================
// Update Member Role
// =========================================
export const updateWorkspaceMemberRoleController = async (
    req: AuthRequest,
    res: Response
) => {
    try {
        const workspaceId = req.params.workspaceId as string;
        const memberId = req.params.memberId as string;
        const { roleId } = req.body;

        const updatedMember = await updateWorkspaceMemberRole(
            workspaceId,
            memberId,
            roleId,
            req.userId!
        );

        res.status(200).json({
            success: true,
            message: "Member role updated successfully",
            data: updatedMember,
        });
    } catch (error: any) {
        res.status(500).json({
            success: false,
            message:
                error.message || "Failed to update member role",
        });
    }
};

// =========================================
// Remove Member
// =========================================
export const removeWorkspaceMemberController = async (
    req: AuthRequest,
    res: Response
) => {
    try {
        const workspaceId = req.params.workspaceId as string;
        const memberId = req.params.memberId as string;

        await removeWorkspaceMember(
            workspaceId,
            memberId,
            req.userId!
        );

        res.status(200).json({
            success: true,
            message: "Member removed successfully",
        });
    } catch (error: any) {
        res.status(500).json({
            success: false,
            message:
                error.message || "Failed to remove workspace member",
        });
    }
};

// =========================================
// Leave Workspace
// =========================================
export const leaveWorkspaceController = async (
    req: AuthRequest,
    res: Response
) => {
    try {
        const workspaceId = req.params.workspaceId as string;

        await leaveWorkspace(
            workspaceId,
            req.userId!
        );

        res.status(200).json({
            success: true,
            message: "Successfully left the workspace",
        });
    } catch (error: any) {
        res.status(500).json({
            success: false,
            message:
                error.message || "Failed to leave workspace",
        });
    }
};

// =========================================
// Transfer Ownership
// =========================================
export const transferWorkspaceOwnershipController = async (
    req: AuthRequest,
    res: Response
) => {
    try {
        const workspaceId = req.params.workspaceId as string;
        const { newOwnerId } = req.body;

        await transferWorkspaceOwnership(
            workspaceId,
            newOwnerId,
            req.userId!
        );

        res.status(200).json({
            success: true,
            message: "Workspace ownership transferred successfully",
        });
    } catch (error: any) {
        res.status(500).json({
            success: false,
            message:
                error.message ||
                "Failed to transfer workspace ownership",
        });
    }
};