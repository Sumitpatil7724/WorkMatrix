import {Request, Response} from 'express';
import {getUserWorkspaces,getWorkspaceById,createWorkspace,updateWorkspace,deleteWorkspace,restoreWorkspace} from './workspace.service';
import { AuthRequest } from '../../middleware/auth.middleware';


export const getWorkspacesController = async(req: AuthRequest, res: Response) => {
    try{
        const workspaces = await getUserWorkspaces(req.userId!);
        res.status(200).json({
            success: true,
            data: workspaces
        });
    }catch(error:any){
        res.status(500).json({
            success: false,
            message: error.message || "Failed to retrieve workspaces",
        });
    }
};

export const getWorkspaceController = async(req: AuthRequest, res: Response) => {
    try{
        const workspaceId = req.params.id as string;
        const workspace = await getWorkspaceById(workspaceId, req.userId!);
        res.status(200).json({
            success: true,
            data: workspace,
        });
    }catch(error:any){
        res.status(500).json({
            success: false,
            message: error.message || "Failed to retrieve workspace",
        });
    }
};

export const createWorkspaceController = async(req: AuthRequest , res: Response) => {
    try{
        // Implementation for creating a workspace will go here
        const workspaceData = await createWorkspace(req.body, req.userId!);

        res.status(201).json({
            success: true,
            data: workspaceData,
        });

    }catch(error:any){
        res.status(500).json({
            success: false,
            message: error.message || "Failed to create workspace",
        });
    }       
};


export const updateWorkspaceController = async(req: AuthRequest , res: Response) => {
    try{
        // Implementation for updating a workspace will go here
        const workspaceId = req.params.id as string;

        const workspaceData = await updateWorkspace(workspaceId, req.userId!, req.body);

        res.status(200).json({
            success: true,
            data: workspaceData,
        });

    }catch(error:any){
        res.status(500).json({
            success: false,
            message: error.message || "Failed to update workspace",
        });
    }
};

export const deleteWorkspaceController = async(req:AuthRequest, res: Response) => {
    try{
        const workspaceId = req.params.id as string;

        await deleteWorkspace(workspaceId, req.userId!);
        res.status(200).json({
            success: true,
            message: "Workspace deleted successfully",
        });
    }catch(error:any){
        res.status(500).json({
            success: false,
            message: error.message || "Failed to delete workspace",
        });
    }
};

export const restoreWorkspaceController = async(req:AuthRequest, res: Response) => {
    try{
        const workspaceId = req.params.id as string;
        const workspace = await restoreWorkspace(workspaceId, req.userId!);
        res.status(200).json({
            success: true,
            data: workspace,
        });
    }catch(error:any){
        res.status(500).json({
            success: false,
            message: error.message || "Failed to restore workspace",
        });
    }
};
