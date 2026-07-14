import jwt, { type JwtPayload } from "jsonwebtoken";
import { type Request, type Response, type NextFunction } from "express";
import { User } from "../models/User.model.js";
import { type Document } from "mongoose";
import { type IUser } from "../models/User.model.js";

interface customRequest extends Request {
    user?: Document<unknown, {}, IUser> & IUser;
}

const verifyJwt = async (req : customRequest, res : Response, next : NextFunction) => {
    try {
        const token = req.cookies?.access_token || req.headers?.authorization?.replace("Bearer ", "");
        if(!token) {
            return res.status(401).json({message: "Access token is required"});
        }

        const decodedToken = jwt.verify(
            token,
            process.env.ACCESS_TOKEN_SECRET as string
        ) as JwtPayload;

        const user = await User.findById(decodedToken?.userId)

        if(!user){
            return res.status(401).json({message: "Invalid Access Token"});
        }

        req.user = user;
        next();

    } catch (error : any) {
        console.error("Error verifying JWT:", error?.message);
        return res.status(401).json({message: "Invalid Access Token"});
    }
}

export default verifyJwt;