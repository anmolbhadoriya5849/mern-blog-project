import { type Request, type Response } from "express";
import { Blog } from "../models/Blogs.model.js";
import { Schema, type Document } from "mongoose";
import { type IUser } from "../models/User.model.js";

interface customRequest extends Request {
    user?: Document<unknown, {}, IUser> & IUser;
}

const getAllBlogs = async (req: Request, res: Response) => {
    try {

        const blogs = await Blog.find()
            .populate("author", "personal_info.fullname personal_info.profile_img personal_info.username")
            .sort({createdAt: -1}); // latest first

        return res.status(200).json(blogs);

    } catch (error) {
        return res.status(500).json({message: "Error fetching blogs"});
    }
}

const publishBlog = async (req: customRequest, res: Response) => {
    const { title, des, banner, content } = req.body;

    if(!title || !des || !banner || !content) {
        return res.status(400).json({message: "All fields required"});
    }

    const blogId = req.user?.personal_info.email.split("@")[0];

    try {
        
        const newBlog = await Blog.create({
            title,
            banner,
            des,
            author: req.user?._id,
            content,
            blog_id: blogId,
        })

        await newBlog.save();
        return res.status(200).json({message: "Blog created successfully"});

    } catch (error) {
        return res.status(500).json({message: "Error creating blog"});
    }
}

const getBlogById = async (req: Request, res: Response) => {
    try {
        const blogId = req.params.id;

        const blog = await Blog.findById(blogId)
            .populate("author", "personal_info.fullname personal_info.profile_img personal_info.username")
            .exec();

        if(!blog) {
            return res.status(404).json({message: "Blog not found"});
        }

        return res.status(200).json(blog);

    } catch (error) {
        console.error(error);
        return res.status(500).json({message: "Error fetching blog"});
    }
}

const upadateBlog = async (req: Request, res: Response) => {
    try {
        
        const blogId = req.params.id;
        const userId = (req as customRequest).user?._id;

        const blog = await Blog.findById(blogId);

        if(!blog) {
            return res.status(404).json({message: "Blog not found"});
        }

        if(blog.author.toString() !== userId) {
            return res.status(401).json({message: "You are not the author of this blog"});
        }

        const { title, des, banner, content } = req.body;

        blog.title = title ?? blog.title;
        blog.des = des ?? blog.des;
        blog.banner = banner ?? blog.banner;
        blog.content = content ?? blog.content;

        await blog.save();
        return res.status(200).json({message: "Blog updated successfully"});

    } catch (error) {
        console.error(error);
        return res.status(500).json({message: "Error updating blog"});
    }
}

const deleteBlog = async (req: Request, res: Response) => {
    try {
        
        const blogId = req.params.id;
        const userId = (req as customRequest).user?._id;

        const blog = await Blog.findById(blogId);

        if(!blog) {
            return res.status(404).json({message: "Blog not found"});
        }

        if(blog.author.toString() !== userId) {
            return res.status(401).json({message: "You are not the author of this blog"});
        }

        await blog.deleteOne();
        return res.status(200).json({message: "Blog deleted successfully"});

    } catch (error) {
        console.error(error);
        return res.status(500).json({message: "Error deleting blog"});
    }
}

const likeUnlikeBlog = async (req: Request, res: Response) => {
    try {
        
        const blogId = req.params.id;
        const userId = (req as customRequest).user?._id as string;

        const blog = await Blog.findById(blogId);

        if(!blog) {
            return res.status(404).json({message: "Blog not found"});
        }

        const isLiked = blog.activity.likedBy.map((id) => id.toString()).includes(userId);

        if(isLiked){
            blog.activity.likedBy = blog.activity.likedBy.filter((id) => id.toString() !== userId.toString());
            blog.activity.likes -= 1;
        } else {
            blog.activity.likedBy.push(new Schema.Types.ObjectId(userId));
            blog.activity.likes += 1;
        }

        await blog.save();
        return res.status(200).json({
            message: isLiked ? "Blog unliked successfully" : "Blog liked successfully",
            likes: blog.activity.likes
        });

    } catch (error) {
        console.error(error);
        return res.status(500).json({message: "Error liking/unliking blog"});
    }
}

const incrementView = async (req: Request, res: Response) => {
    try {
        
        const blogId = req.params.id;

        const blog = await Blog.findById(blogId);

        if(!blog) {
            return res.status(404).json({message: "Blog not found"});
        }

        if(blog.activity && blog.activity.reads !== undefined){
            blog.activity.reads += 1;
            console.log("andar gaya");
        }

        console.log("bahar aaya");
        await blog.save();
        return res.status(200).json({
            message: "Blog view incremented",
            reads: blog.activity.reads
        });

    } catch (error) {
        console.error(error);
        return res.status(500).json({message: "Error incrementing blog view"});
    }
}


export {publishBlog, getAllBlogs, getBlogById, upadateBlog, deleteBlog, likeUnlikeBlog, incrementView};