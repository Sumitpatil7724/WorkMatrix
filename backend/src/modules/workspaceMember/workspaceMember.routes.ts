import { Router } from "express";
import { authMiddleware } from "../../middleware/auth.middleware";
import {
    getWorkspaceMembersController,
    getWorkspaceMemberByIdController,
    updateWorkspaceMemberRoleController,
    removeWorkspaceMemberController,
    leaveWorkspaceController,
    transferWorkspaceOwnershipController,
} from "./workspaceMember.controller";

const router = Router();

// Get all members
router.get( "/:workspaceId/members", authMiddleware, getWorkspaceMembersController);

// Get single member
router.get(
    "/:workspaceId/members/:memberId",
    authMiddleware,
    getWorkspaceMemberByIdController
);

// Update member role
router.patch(
    "/:workspaceId/members/:memberId/role",
    authMiddleware,
    updateWorkspaceMemberRoleController
);

// Remove member
router.delete(
    "/:workspaceId/members/:memberId",
    authMiddleware,
    removeWorkspaceMemberController
);

// Leave workspace
router.patch(
    "/:workspaceId/members/leave",
    authMiddleware,
    leaveWorkspaceController
);

// Transfer ownership
router.patch(
    "/:workspaceId/transfer-ownership",
    authMiddleware,
    transferWorkspaceOwnershipController
);

export default router;