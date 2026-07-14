import { response, type Request, type Response } from 'express';
import { User } from '../models/User.model.js';
import jwt from "jsonwebtoken";
import type { JwtPayload } from "jsonwebtoken";
import sendEmail from '../utils/email.config.js';
import { uploadOnCloudinary, deleteFromCloudinary } from '../utils/cloudinary.js';


interface RegisterUserRequestBody {
    fullname: string;
    email: string;
    password: string;
}

const options = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
}

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const passwordRegex = /^(?=.*[A-Z])(?=.*\d).{6,}$/;

const uploadBanner = async (req: Request, res: Response) => {
    console.log("uploadBanner router hit");

    let cloudinaryResponse;
    try {
        const localFilePath = req.file?.path;

        if(!localFilePath) return res.status(400).json({message: "No file uploaded"});

        cloudinaryResponse = await uploadOnCloudinary(localFilePath, "banner");

        if(!cloudinaryResponse) return res.status(400).json({message: "Error in uploading file on cloudinary"});

        return res.status(200).json({message: "File uploaded on cloudinary", url: cloudinaryResponse.url});
    } catch (error) {
        await deleteFromCloudinary(cloudinaryResponse?.public_id ?? "");
    }
}
const verifyOtpAndLogin = async (req: Request, res: Response) => {

    console.log("verify-email router hit");
    try {
        const { email, otp } = req.body;
    
        if (!email || !otp) {
            return res.status(400).json({ message: "Email and OTP are required" });
        }
    
        const user = await User.findOne({ "personal_info.email": email, "verificationCode": otp });
    
        if (!user) {
            return res.status(400).json({ message: "Invalid OTP or email" });
        }
    
        user.isVerified = true;
        user.verificationCode = "";
    
        // generate JWT
    
        // @ts-ignore
        const { access_token, refresh_token } = await generateAccessAndRefreshToken(user._id, user.personal_info.email);
    
        // store refresh token in DB
    
        user.refresh_token = refresh_token;
        await user.save({ validateBeforeSave: false });
        // send cookie
        
        return res.status(200)
        .cookie("refresh_token", refresh_token, options)
        .cookie("access_token",access_token, options)
        .json({
            message: "Email verified and user logged in successfully",
            user: {
                fullname: user.personal_info.fullname,
                email: user.personal_info.email,
                access_token: access_token,
                profile_img: user.personal_info.profile_img || "",
                username: user.personal_info.username,
            },
            
        })
    
    } catch (error) {
        console.error("Error during OTP verification:", error);
        return res.status(500).json({ message: "Internal server error" });
    }}

const generateAccessAndRefreshToken = async (userId: string, email: string) => {

    if (!process.env.ACCESS_TOKEN_SECRET || !process.env.ACCESS_TOKEN_EXPIRY || !process.env.REFRESH_TOKEN_SECRET || !process.env.REFRESH_TOKEN_EXPIRY) {
        throw new Error("FATAL ERROR: JWT Secret or Expiry is not defined in .env file.");
    }

    try {
        // Explicitly type the payload to be safe
        const accessTokenPayload: JwtPayload = { userId, email };
        const refreshTokenPayload: JwtPayload = { userId };

        // ==================================================================
        // THE FINAL FIX: Assign env variables to constants first.
        // This resolves TypeScript's confusion inside the options object.
        // ==================================================================
        const accessTokenSecret = process.env.ACCESS_TOKEN_SECRET;
        const accessTokenExpiry = process.env.ACCESS_TOKEN_EXPIRY;
        
        const refreshTokenSecret = process.env.REFRESH_TOKEN_SECRET;
        const refreshTokenExpiry = process.env.REFRESH_TOKEN_EXPIRY;

        // @ts-ignore
        const access_token = jwt.sign(
            accessTokenPayload,
            accessTokenSecret,
            { expiresIn: accessTokenExpiry } // Now use the clean constant
        );

        // @ts-ignore
        const refresh_token = jwt.sign(
            refreshTokenPayload,
            refreshTokenSecret,
            { expiresIn: refreshTokenExpiry } // And here as well
        );

        return { access_token, refresh_token };

    } catch (error) {
        console.error("Error during token generation:", error);
        throw new Error("Unable to create authentication tokens.");
    }
};

const registerUser = async (
    req: Request<unknown, unknown, RegisterUserRequestBody>,
    res: Response
) => {
    console.log("register router hit");
    const {fullname, email, password} = req.body;

    // validate the data
    if(!fullname || !email || !password) {
        return res.status(400).json({message: "All fields are required"});
    }

    if(!emailRegex.test(email)) {
        return res.status(400).json({message: "Invalid email format"});
    }

    if(!passwordRegex.test(password)) {
        return res.status(400).json({message: "Password must be at least 6 characters long, contain at least one uppercase letter and one number"});
    }

    // check if user already exists in DB

    const user = await User.findOne({ "personal_info.email": email })

    if(user) {
        return res.status(409).json({message: "User already exists"});
    }

    // hash the password automatically using mongoose pre 'save' hook

    // create user in DB

    // generate unique username
    // @ts-ignore
    const username = email.split("@")[0] + Math.floor(Math.random() * 1000);

    const verificationCode = Math.floor(100000 + Math.random() * 900000); // 6 digit code

    // @ts-ignore

    const newUser = new User({
        personal_info: {
            fullname,
            email,
            password,
            username,
        },
        verificationCode: verificationCode.toString(),
    })

    await newUser.save();

    await sendEmail(email, verificationCode.toString());

    // generate JWTf

    // send response
    res.status(201).json({message: "User registered successfully"});
}

const loginUser = async (req: Request, res: Response) => {
    // req body -> data
    // username or email
    //find the user
    //password check
    //access and referesh token
    //send cookie

    const {email, password} = req.body;

    if(!email || !password) {
        return res.status(400).json({message: "All fields are required"});
    }

    const user = await User.findOne({"personal_info.email": email});

    if(!user) {
        return res.status(401).json({message: "User not found"});
    }

    // compare the password with hashed password in DB

    const isPasswordCorrect = await user.isPasswordCorrect(password);

    if(!isPasswordCorrect) {
        return res.status(401).json({message: "Password is incorrect"});
    }

    // generate JWT

    // @ts-ignore
    const { access_token, refresh_token } = await generateAccessAndRefreshToken(user._id, user.personal_info.email);

    // store refresh token in DB

    user.refresh_token = refresh_token;
    await user.save({ validateBeforeSave: false });

    // send cookie


    // send response
    
    return res.status(200)
    .cookie("refresh_token", refresh_token, options)
    .cookie("access_token",access_token, options)
    .json({
        message: "User logged in successfully",
        user: {
            fullname: user.personal_info.fullname,
            email: user.personal_info.email,
            access_token: access_token,
            profile_img: user.personal_info.profile_img,
            username: user.personal_info.username,
        },
        
    })

}

export {registerUser, loginUser, verifyOtpAndLogin, generateAccessAndRefreshToken, uploadBanner};