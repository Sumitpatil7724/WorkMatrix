import {Workspace} from "./workspace.model";
import { WorkspaceDTO } from "./workspace.types";
import { mapWorkspace } from "./workspace.mapper";
import mongoose from "mongoose";
import { PERMISSIONS } from "../../constants/permissions";
import { Role } from "../role/role.model";
import { WorkspaceMember } from "../workspaceMember/workspaceMember.model";

export const getUserWorkspaces = async(
    userId: string
): Promise<WorkspaceDTO[]> => {
    const workspaces = await Workspace.find({owner: userId, isDeleted: false });
    return workspaces.map(mapWorkspace);
};

export const getWorkspaceById = async(
    workspaceId: string,
    userId: string 
) : Promise<WorkspaceDTO> => {

        // ✅ 1. Validate ObjectId (VERY IMPORTANT)
    if (!mongoose.Types.ObjectId.isValid(workspaceId)) {
        throw new Error("Invalid workspace ID");
    }

    const workspace = await Workspace.findById(workspaceId);

    if(!workspace){
        throw new Error("Workspace not found");
    }

    // 🔐 Ownership check
    if(workspace.owner.toString() !== userId){
        throw new Error("Unauthorized access to this workspace");
    }

    // ❗ 5. Soft delete check (NEW)
    if (workspace.isDeleted) {
        throw new Error("Workspace has been deleted");
    }

    return mapWorkspace(workspace);
};

export const createWorkspace = async(
    data:{
        companyName: string,
        licenceNumber: string,
        industryType: string,
        description?: string;
    },
    userId: string
) : Promise<WorkspaceDTO> => {

    //add Mongoose Session and Transaction Validation here in future for better data integrity
    const session = await mongoose.startSession();
    session.startTransaction();

    try{
        // Check for existing workspace with same licence number
        const {companyName, licenceNumber, industryType, description} = data;

        // ✅ 1. Basic validation
        if (!companyName || !licenceNumber || !industryType) {
            throw new Error("Missing required fields");
        }

        //✅ 2. check for duplicate licence number
        const existingWorkspace = await Workspace.findOne({ licenceNumber }).session(session);
        if (existingWorkspace) {
            throw new Error("A workspace with this licence number already exists");
        }

        // ✅ 3. Create workspace
        const [newWorkspace] = await Workspace.create(
            [{
            companyName,
            licenceNumber,
            industryType,
            description,
            owner: userId, // 🔐 NEVER take from client
            }], 
            { session }
        );

        // ✅ 4. Create default "Admin" role for the workspace (with all permissions)
        const [ownerRole, adminRole, memberRole] = await Role.create(
            [
                {
                    workspaceId:newWorkspace._id,
                    name: "owner",
                    permissions: [...PERMISSIONS], // Owner gets all permissions
                    isSystemRole: true,
                },
                {
                    workspaceId:newWorkspace._id,
                    name: "admin",
                    permissions:[
                        "view_workspace",
                        "invite_member",
                        "view_members",
                        "create_role",
                        "view_roles",
                        "create_task",
                        "update_task",
                    ],
                    isSystemRole: true,
                },
                {
                    workspaceId: newWorkspace._id,
                    name: "member",
                    permissions: [
                        "view_workspace",
                        "view_members",
                        "view_roles",
                        "view_task",
                    ],
                    isSystemRole: true, 
                }
            ],{ session }
        );

        // ✅ 5. Add creator as workspace member with "Owner" role
            // 3. creator becomes owner member
        await WorkspaceMember.create(
            [{
                workspaceId: newWorkspace._id,
                userId,
                roleId: ownerRole._id,
                status: "active"
            }],
            { session }
        );

        await session.commitTransaction();
        session.endSession();

        // ✅ 4. Return DTO (clean response)
        return mapWorkspace(newWorkspace);

    } catch (error) {
        await session.abortTransaction();
        session.endSession();
        throw error;
    }


   
    
};


export const updateWorkspace = async(
    workspaceId: string,
    userId: string,
    data:{
        companyName?: string,
        industryType?: string,
        description?: string;
       
    }
) : Promise<WorkspaceDTO> => {

    const workspace = await Workspace.findById(workspaceId);

     if(!workspace){
        throw new Error("Workspace not found");
    }

    // 🔐 Ownership check
    if(workspace.owner.toString() !== userId){
        throw new Error("Unauthorized access to this workspace");
    }

    // ✅ Update allowed fields only (only provided ones)
    if(data.companyName) workspace.companyName = data.companyName;
    if (data.industryType) workspace.industryType = data.industryType;
    if (data.description !== undefined) workspace.description = data.description;

    await workspace.save();

    return mapWorkspace(workspace);
};

export const deleteWorkspace = async(
    workspaceId: string,
    userId: string
) : Promise<void> => {

    //1.valadate workspaceId
    if(mongoose.Types.ObjectId.isValid(workspaceId)){
        throw new Error("Invalid workspace ID");
    }

    //2.find workspace
    const workspace = await Workspace.findById(workspaceId);
    if(!workspace){
        throw new Error("Workspace not found");
    }

    //3.check ownership
    if(workspace.owner.toString() !== userId){
        throw new Error("Unauthorized access to this workspace");
    }

    //4 check if already deleted
    if(workspace.isDeleted){
        throw new Error("Workspace already deleted");
    } 

    //5 mark as soft deleted (isDeleted = true, deletedAt = new Date())
    workspace.isDeleted = true;
    workspace.deletedAt = new Date();

    await workspace.save();
};


export const restoreWorkspace = async(
    workspaceId: string,
    userId: string
) : Promise<WorkspaceDTO> => {

    //1.valadate workspaceId
    if(mongoose.Types.ObjectId.isValid(workspaceId)){
        throw new Error("Invalid workspace ID");
    }

    //2.find workspace
    const workspace = await Workspace.findById(workspaceId);
    if(!workspace){
        throw new Error("Workspace not found");
    }

    //3.check ownership
    if(workspace.owner.toString() !== userId){
         throw new Error("Unauthorized access to this workspace");
    }

    //4 check if not deleted
    if(!workspace.isDeleted){
        throw new Error("Workspace is not deleted");
    }   

    const THIRTY_DAYS = 30 * 24 * 60 * 60 * 1000; // 30 days in milliseconds

    const deletedTime = new Date(workspace.deletedAt!).getTime();

    const currentTime = Date.now();

    if (currentTime - deletedTime > THIRTY_DAYS) {
        throw new Error("Cannot restore workspace. Deletion period exceeded.");
    }

    //5 restore workspace (isDeleted = false, deletedAt = null)
    workspace.isDeleted = false;
    workspace.deletedAt = null;

    await workspace.save();

    return mapWorkspace(workspace);

};
