import {Router} from 'express';
import { authMiddleware } from '../../middleware/auth.middleware';
import { createNewRoleController, getAllRolesController, getRoleController, updateRoleController, deleteRoleController } from './role.controller';


const router = Router();

router.post("/:workspaceId/roles", authMiddleware, createNewRoleController);

router.get("/:workspaceId/roles", authMiddleware, getAllRolesController);

router.get("/:workspaceId/roles/:roleId", authMiddleware, getRoleController);

router.put("/:workspaceId/roles/:roleId", authMiddleware, updateRoleController);

router.delete("/:workspaceId/roles/:roleId", authMiddleware, deleteRoleController);

export default router;