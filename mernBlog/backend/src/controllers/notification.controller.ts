import { type Request, type Response } from "express";
import { Blog } from "../models/Blogs.model.js";
import { Comment } from "../models/Comment.model.js";
import { Schema, type Document } from "mongoose";
import { type IUser } from "../models/User.model.js";
import { Notification } from "../models/Notification.model.js";

interface customRequest extends Request {
    user? : Document<unknown, {}, IUser> & IUser;
}

const getAllNotifications = async (req: customRequest, res: Response) => {
    try {
        const userId = req.user?._id;

        const notifications = await Notification.find({
            notification_for: userId,
        })
            .populate('sender', 'personal_info.fullname personal_info.profile_img personal_info.username')
            .populate('blog', 'title')
            .populate('comment', 'comment')
            .sort({createdAt: -1})

        return res.status(200).json(notifications);


    } catch (error) {
        console.error(error);
        return res.status(500).json({message: "Error fetching notifications"});
    }
}

const markAllRead = async (req: customRequest, res: Response) => {
    try {
        const userId = req.user?._id;

        await Notification.updateMany({
            notification_for: userId,
            seen: false
        },{
            $set: {
                seen: true
            }
        })
        
    } catch (error) {
        console.error(error);
        return res.status(500).json({message: "Error marking notifications as read"});
    }
}

export {getAllNotifications, markAllRead}