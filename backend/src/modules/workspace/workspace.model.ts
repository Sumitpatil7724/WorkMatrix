import {Schema ,model, mongo} from 'mongoose';
import { IWorkspace } from './workspace.types';

const workspaceSchema = new Schema<IWorkspace>({
    companyName :{
        type : String,
        require: true,
        trim : true,
    },
    licenceNumber : {
        type : String,
        require: true,
        unique : true,
    },
    industryType : {
        type : String,
        require: true,
    },
    description : {
        type : String,      
    },  
    isVerified : {
        type : Boolean,
        default : false,
    },
    owner : {    
        type : Schema.Types.ObjectId,
        ref : "User",
        require : true,
    },
    isDeleted: {
        type: Boolean,
        default: false,
    },
    deletedAt: {
        type: Date,
        default: null,
    }
}, { timestamps: true });

export const Workspace = model<IWorkspace>("Workspace",workspaceSchema);