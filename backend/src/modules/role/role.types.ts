import {Document} from 'mongoose';
import { Types } from 'mongoose';

export interface IRole extends Document {
    workspaceId : Types.ObjectId; // ✅ FIXED; // workspaceId
    name  : string;               // role name (unique per workspace)
    permissions : string[];       // list of permissions
    isSystemRole : boolean;       // indicates if this is a system role (e.g., Admin, Member)
    isDeleted: boolean;          // indicates if the role is soft-deleted
    deletedAt: Date | null;      // timestamp of when the role was soft-deleted
    createdAt: Date;
    updatedAt: Date;
}


//this is the shape we expose to the outside world (API response)
//it does NOT extend Document
export type RoleDTO = {
  _id: string;
  workspaceId: string;
  name: string;
  permissions: string[];
  isSystemRole: boolean;
  // updatedAt: Date;
  createdAt: Date;
};