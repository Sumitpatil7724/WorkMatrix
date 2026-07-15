import {Request,Response} from 'express';
import {createNewRole, getAllRolesInWorksapce, getRoleById, updateRole, deleteRole} from './role.service';
import { AuthRequest } from '../../middleware/auth.middleware';


export const createNewRoleController = async(req: AuthRequest, res: Response) => {
    try{
        const workspaceId = req.params.workspaceId as string;
        const newRole = await createNewRole(
            req.body,
            req.userId!,
            workspaceId
        );

        res.status(201).json({
            success: true,
            data: newRole,
        });
    }catch(error:any){
        res.status(500).json({
            success: false,
            message: error.message || "Failed to create role",
        });
    }
};


export const getAllRolesController = async(req: AuthRequest, res: Response) => {
    try{
        const workspaceId = req.params.workspaceId as string;
        const roles = await getAllRolesInWorksapce(
            workspaceId,
            req.userId!
        );

        res.status(200).json({
            success: true,
            data: roles,
        });
    }catch(error:any){
        res.status(500).json({
            success: false,
            message: error.message || "Failed to retrieve roles",   

        });
    }
};

export const getRoleController = async(req: AuthRequest, res: Response) => {
    try{
        const workspaceId = req.params.workspaceId as string;
        const roleId = req.params.roleId as string;
        const role = await getRoleById(
            roleId,
            req.userId!,
            workspaceId
        );
        res.status(200).json({
            success: true,
            data: role,
        });
    }
    catch(error:any){   
        res.status(500).json({
            success: false,
            message: error.message || "Failed to retrieve role",
        });
    }
};

export const updateRoleController = async(req: AuthRequest, res: Response) => {
    try{
        const workspaceId = req.params.workspaceId as string;
        const roleId = req.params.roleId as string; 
        const updatedRole = await updateRole(
            roleId,
            req.body,
            req.userId!,
            workspaceId
        );
        res.status(200).json({
            success: true,
            data: updatedRole,
        });
    }catch(error:any){
        res.status(500).json({      
            success: false,
            message: error.message || "Failed to update role",
        });
    }
};

export const deleteRoleController = async(req: AuthRequest, res: Response) => {
    try{
        const workspaceId = req.params.workspaceId as string;
        const roleId = req.params.roleId as string;
        await deleteRole(
            roleId,
            req.userId!,
            workspaceId 
        );
        res.status(200).json({
            success: true,
            message: "Role deleted successfully",
        });
    }catch(error:any){
        res.status(500).json({      
            success: false,
            message: error.message || "Failed to delete role",
        });
    }   
};
        