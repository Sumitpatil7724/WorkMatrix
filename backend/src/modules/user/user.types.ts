import { Document } from "mongoose";

export interface IUser extends Document {
    fullName: string;
    email:string;
    password:string;
    mobile?:string;
    isEmailVerified:boolean;
    createdAt: Date;
    updatedAt: Date;
}


/**
 * This is the shape we expose to the outside world (API response)
 * It does NOT extend Document
 * It does NOT contain password
 */
export type UserDTO = {
  _id: string;
  fullName: string;
  email: string;
  mobile?: string;
  isEmailVerified: boolean;
  createdAt: Date;
  updatedAt: Date;
};