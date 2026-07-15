import {Request, Response} from 'express';
import { AuthRequest } from '../../middleware/auth.middleware';
import {listInvitedMembers,sendWorkspaceInvite,verifyWorkspaceInviteToken,acceptWorkspaceInvite,rejectWorkspaceInvite,cancelWorkspaceInvite,resendWorkspaceInvite} from './workspaceInvite.service';

export const listInvitedMembersController = async(req: AuthRequest, res: Response) => {
    try{
        const workspaceId = req.params.workspaceId as string;
        const invitedMembers = await listInvitedMembers(workspaceId, req.userId!);
        res.status(200).json({
            success: true,
            data: invitedMembers,
        });
    }catch(error:any){
        res.status(500).json({
            success: false,
            message: error.message || "Failed to retrieve invited members",
        });
    }
};

export const sendWorkspaceInviteController = async(req: AuthRequest, res: Response) => {
    try{
        const workspaceId = req.params.workspaceId as string;
        const { email, roleId } = req.body;
        await sendWorkspaceInvite(workspaceId, email, roleId, req.userId!);
        res.status(201).json({
            success: true,
            message: "Invite sent successfully",
        });
    }catch(error:any){
        res.status(500).json({
            success: false,
            message: error.message || "Failed to send workspace invite",
        });

    }
};

export const verifyWorkspaceInviteTokenController = async(req: Request, res: Response) => {
    try{
        const token  = req.params.token as string;
        const inviteDetails = await verifyWorkspaceInviteToken(token);
        res.status(200).json({
            success: true,
            data: inviteDetails,
        });
    }
    catch(error:any){
        res.status(500).json({
            success: false,
            message: error.message || "Failed to verify workspace invite token",
        });
    }       
};


export const acceptWorkspaceInviteController = async(req: AuthRequest, res: Response) => {
   try{
        // const { token } = req.body;
        //accept token from params
        const token = req.params.token as string;
        await acceptWorkspaceInvite(token, req.userId!);
        res.status(200).json({
            success: true,
            message: "Invite accepted successfully",
        });
    }catch(error:any){
        res.status(500).json({
            success: false,
            message: error.message || "Failed to accept workspace invite",
        });
    }
};


export const cancelWorkspaceInviteController = async(req: AuthRequest, res: Response) => {
    try{
        const inviteId = req.params.inviteId as string;
        await cancelWorkspaceInvite(inviteId, req.userId!);
        res.status(200).json({
            success: true,
            message: "Invite canceled successfully",
        });
    }catch(error:any){
        res.status(500).json({
            success: false,
            message: error.message || "Failed to cancel workspace invite",
        });
    }
};

export const rejectWorkspaceInviteController = async(req:AuthRequest, res: Response) => {
    try{
        const token = req.params.token as string;
        await rejectWorkspaceInvite(token, req.userId!);
        res.status(200).json({
            success: true,
            message: "Invite rejected successfully",
        });
    }catch(error:any){
        res.status(500).json({
            success: false,
            message: error.message || "Failed to reject workspace invite",
        });
    }
};


export const resendWorkspaceInviteController = async(req: AuthRequest, res: Response) => {
    try{
        const inviteId = req.params.inviteId as string;
        await resendWorkspaceInvite(inviteId, req.userId!);
        res.status(200).json({
            success: true,
            message: "Invite resent successfully",
        });
    }catch(error:any){
        res.status(500).json({
            success: false,
            message: error.message || "Failed to resend workspace invite",
        });

    }
};


