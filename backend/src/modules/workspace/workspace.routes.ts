import {Router} from 'express';
import { authMiddleware } from '../../middleware/auth.middleware';
import { getWorkspacesController ,getWorkspaceController, updateWorkspaceController,createWorkspaceController,deleteWorkspaceController,restoreWorkspaceController} from './workspace.controller';

const router = Router();

router.post("/", authMiddleware, createWorkspaceController);

router.get("/", authMiddleware, getWorkspacesController);

router.get("/:id", authMiddleware, getWorkspaceController);

router.patch("/:id", authMiddleware, updateWorkspaceController);

router.delete("/:id", authMiddleware, deleteWorkspaceController);

router.patch("/:id/restore", authMiddleware, restoreWorkspaceController);

export default router;