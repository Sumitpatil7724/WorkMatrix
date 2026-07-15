import {Schema,model} from 'mongoose';
import { IRole } from './role.types';

const roleSchema = new Schema<IRole>({
    workspaceId : {
        type : Schema.Types.ObjectId,
        ref: "Workspace",
        required : true,
    },
    name : {
        type : String,
        required: true,
        trim: true,
        lowercase: true,
    },
    permissions : {
        type : [String],
        default : [],
    },
    isSystemRole : {
        type : Boolean,
        default : false,    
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

// 🔥 IMPORTANT: compound unique index
roleSchema.index({ workspaceId: 1, name: 1 }, { unique: true });

export const Role = model<IRole>("Role",roleSchema);

