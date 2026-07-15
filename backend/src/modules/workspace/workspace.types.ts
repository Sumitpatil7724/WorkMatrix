import {Document} from 'mongoose';
import { Types } from 'mongoose';

export interface IWorkspace extends Document {
    companyName : string;
    licenceNumber : string;
    industryType : string;
    description? : string;
    isVerified: boolean;
    owner : Types.ObjectId; // ✅ FIXED; // userId
    isDeleted: boolean;
    deletedAt: Date | null;
}


//this is the shape we expose to the outside world (API response)
//it does NOT extend Document
export type WorkspaceDTO = {
  _id: string;
  companyName: string;
  licenceNumber: string;
  industryType: string;
  description?: string;
  isVerified: boolean;
  owner: string;
};