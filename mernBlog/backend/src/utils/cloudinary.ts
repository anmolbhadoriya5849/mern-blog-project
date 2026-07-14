import {v2 as cloudinary} from "cloudinary";
import fs from "fs";
import dotenv from "dotenv";


dotenv.config();

const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
const apiKey = process.env.CLOUDINARY_API_KEY;
const apiSecret = process.env.CLOUDINARY_API_SECRET;

if(!cloudName || !apiKey || !apiSecret) {
    throw new Error("Cloudinary credentials not found");
}

//configuring cloudinary
cloudinary.config({
    cloud_name: cloudName,
    api_key: apiKey,
    api_secret: apiSecret
})

const uploadOnCloudinary = async (localFilePath : string, folder : string = "") => {
    try {
        
        if(!localFilePath) return null;

        const response = await cloudinary.uploader.upload(localFilePath, {
            resource_type: "auto",
            folder: folder
        });

        console.log("File uploaded on cloudinary", response.url);

        fs.unlinkSync(localFilePath);
        return response;

    } catch (error) {
        console.log("Error in uploading file on cloudinary", error);
        fs.unlinkSync(localFilePath);
        return null;    
    }
}

const deleteFromCloudinary = async (publicId : string) => {
    try {
        
        if(!publicId) return null;

        const response = await cloudinary.uploader.destroy(publicId);
        console.log("File deleted from cloudinary", response);
        return response;

    } catch (error) {
        
        console.log("Error in deleting file from cloudinary", error);
        return null;

    }
}

export {uploadOnCloudinary, deleteFromCloudinary};