import { User } from "./user.model";
import { UserDTO } from "./user.types";
import { mapUser } from "./user.mapper";    
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";


export const registerUser = async(
    fullName : string,
    email : string,
    password : string,
): Promise<UserDTO> => {

    const existingUser = await User.findOne({email});
    if(existingUser){
        throw new Error("User with this email already exists");
    }

    const hashedPassword = await bcrypt.hash(password,10);

    const newUser = await User.create({
        fullName,
        email,
        password : hashedPassword,
    });

    return mapUser(newUser);
};

export const loginUser = async(
    email : string,
    password : string,
): Promise<{user:UserDTO, token: string }> =>{

    const user = await User.findOne({email});

    if(!user){
        throw new Error("Invalid credentials");
    }

    const isMatch = await bcrypt.compare(password,user.password);

    if(!isMatch){
        throw new Error("Invalid credentials");
    }

    const token = jwt.sign(
        {userId : user._id},
        process.env.JWT_SECRET as string,
        {expiresIn : "1d"},
    );

    return { 
         user: mapUser(user),
         token 
    };
};


export const getCurrentUser = async(
    userId : string
): Promise<UserDTO> =>{
    const user = await User.findById(userId);

    if(!user){
        throw new Error("User not found");
    }
    
    return mapUser(user);
}
