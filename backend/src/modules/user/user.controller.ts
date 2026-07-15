import { Request, Response } from 'express';
import {registerUser, loginUser,getCurrentUser} from './user.service';
import { get } from 'node:http';
import { AuthRequest } from '../../middleware/auth.middleware';


export const register = async(req:Request, res: Response) => {
    try{
        const {fullName,email,password} = req.body;

        const user = await registerUser(fullName,email,password);

        res.status(201).json({
            success: true,
            message: "User registered successfully",
            data: user,
        });

    }catch(error:any){
        res.status(400).json({
            success: false,
            message: error.message || "Registration failed",
        });
    }
};


export const login = async(req:Request,res: Response) => {
    try{
        const {email,password} = req.body;
        const result = await loginUser(email,password);
        res.status(200).json({
            success: true,
            message: "Login successful",
            data: result,
        });
    }
    catch(error:any){
        res.status(400).json({
            success: false,
            message: error.message || "Login failed",
        });     
    }
};

export const getMe = async(req:AuthRequest , res: Response) => {
    try{
        
        const user = await getCurrentUser(req.userId!);

        res.status(200).json({
            success: true,
            message: "Current user retrieved successfully",
            data: user,
        });
    }
    catch(error:any){
        res.status(404).json({
            success: false,
            message: error.message || "Failed to retrieve current user",
        });
    }
};
