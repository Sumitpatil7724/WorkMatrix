import {Router} from 'express';
import { authMiddleware } from '../../middleware/auth.middleware';
import { listInvitedMembersController, sendWorkspaceInviteController, verifyWorkspaceInviteTokenController, acceptWorkspaceInviteController, rejectWorkspaceInviteController, cancelWorkspaceInviteController, resendWorkspaceInviteController } from './workspaceInvite.controller';
const router = Router();

//Get all Invites
router.get("/:workspaceId/", authMiddleware, listInvitedMembersController);

//send workspace invite
router.post("/:workspaceId/invite", authMiddleware, sendWorkspaceInviteController);

//verify workspace invite token
router.get("/verify-token/:token", verifyWorkspaceInviteTokenController);

//accept invite
router.post("/accept/:token", authMiddleware, acceptWorkspaceInviteController);

//cancel invite
router.patch("/cancel/:inviteId", authMiddleware, cancelWorkspaceInviteController);

//reject invite
router.patch("/reject/:token", authMiddleware, rejectWorkspaceInviteController);

//resend invite
router.post("/resend/:inviteId", authMiddleware, resendWorkspaceInviteController);


export default router;