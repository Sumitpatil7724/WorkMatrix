import jwt from "jsonwebtoken";
import { Request, Response, NextFunction } from "express";

export interface AuthRequest extends Request{
    userId?: string;
}

export const authMiddleware = (
    req : AuthRequest,
    res : Response,
    next : NextFunction
)=>{
    const authHeader = req.headers.authorization;

    if(!authHeader || !authHeader.startsWith("Bearer ")){
        return res.status(401).json({
            success: false,
            message: "Unauthorized",
        });
    }

    const token = authHeader.split(" ")[1];

    try{
         if (!process.env.JWT_SECRET) {
             throw new Error("JWT_SECRET is not defined");
         }
         
        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET as string
        ) as { userId: string };   
        
        req.userId = decoded.userId;

        next();
    }catch(error){
        return res.status(401).json({
            success:false,
            message: "Invalid token",
        });
    }
};