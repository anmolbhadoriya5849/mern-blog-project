import { type Request, type Response } from "express";
import { Blog } from "../models/Blogs.model.js";
import { Comment } from "../models/Comment.model.js";
import { Schema, type Document } from "mongoose";
import { type IUser } from "../models/User.model.js";
import { Notification } from "../models/Notification.model.js";

interface customRequest extends Request {
    user?: Document<unknown, {}, IUser> & IUser;
}

const commentOnBlog = async (req: Request, res: Response) => {
    try {
        const id = req.params.id;
        const userId = (req as customRequest).user?._id as Schema.Types.ObjectId;

        const blog = await Blog.findById(id);

        if(!blog) {
            return res.status(404).json({message: "Blog not found"});
        }

        const { comment } = req.body;

        if(!comment) {
            return res.status(400).json({message: "Comment is required"});
        }

        const newComment = await Comment.create({
            comment,
            blog_id: id,
            commented_by: userId,
            blog_author: blog.author,
        })

        const populatedComment = await newComment.populate(
            "commented_by",
            "personal_info.fullname personal_info.profile_img personal_info.username"
        )

        if(blog.activity){
            blog.activity.comments += 1;
            await blog.save({validateBeforeSave: false});
        }

        if(blog.author.toString() !== userId.toString()) {
            await Notification.create({
                type: "comment",
                blog: id,
                notification_for: blog.author,
                sender: userId,
                comment: newComment._id,
            })
        }

        return res.status(200).json({message: "Comment added successfully", comment: populatedComment});

    } catch (error) {
        console.error(error);
        return res.status(500).json({message: "Error commenting on blog"});
    }
}

const getAllComments = async (req: Request, res: Response) => {
    try {
        const id = req.params.id;

        const blog = await Blog.findById(id);

        if(!blog) {
            return res.status(400).json({message: "Blog not found"});
        }

        const comments = await Comment.find({blog_id: id})
            .populate("commented_by", "personal_info.fullname personal_info.profile_img personal_info.username")
            .sort({createdAt: -1}); // latest first

        if(!comments) {
            return res.status(404).json({message: "Comments not found"});
        }

        return res.status(200).json(comments);

    } catch (error) {
        console.error(error);
        return res.status(500).json({messsage: "Error fetching comments"});
    }
}

const updateComment = async (req: customRequest, res: Response) => {
    try {
        const id = req.params.id;
        const userId = req.user?._id as Schema.Types.ObjectId;

        const comment = await Comment.findById(id);

        if(!comment) {
            return res.status(404).json({message: "Comment not found"});
        }

        if(comment.commented_by.toString() !== userId.toString()) {
            return res.status(401).json({message: "You are not the author of this comment"});
        }

        const { comment: newComment } = req.body;

        if (!newComment || newComment.trim() === "") {
            return res.status(400).json({ message: "Comment text cannot be empty" });
        }

        comment.comment = newComment ?? comment.comment;
        await comment.save();

        const populatedComment = await comment.populate(
            "commented_by",
            "personal_info.fullname personal_info.profile_img personal_info.username"
        )

        return res.status(200).json({message: "Comment updated successfully", comment: populatedComment});

    } catch (error) {
        console.error(error);
        return res.status(500).json({message: "Error updating comment"});
    }
}

const deleteComment = async (req: customRequest, res: Response) => {
    try {
        const id = req.params.id;
        const userId = req.user?._id as Schema.Types.ObjectId;

        const comment = await Comment.findById(id);

        if(!comment) {
            return res.status(404).json({message: "Comment not found"});
        }

        if(comment.commented_by.toString() !== userId.toString()) {
            return res.status(401).json({message: "You are not the author of this comment"});
        }

        const blog = await Blog.findById(comment.blog_id);

        if(blog && blog.activity && blog.activity.comments > 0){
            blog.activity.comments -= 1;
            await blog.save({validateBeforeSave: false});
        }

        await comment.deleteOne();

        await Comment.deleteMany({parent: id});

        return res.status(200).json({message: "Comment deleted successfully", comment});

    } catch (error) {
        console.error(error);
        return res.status(500).json({message: "Error deleting comment"});
    }
}

const replyOnComment = async (req: customRequest, res: Response) => {
    try {
        const id = req.params.id;
        const { replyComment } = req.body;

        if(!replyComment) {
            return res.status(400).json({message: "Comment is required"});
        }

        const parentComment = await Comment.findById(id);

        if(!parentComment) {
            return res.status(404).json({message: "Parent comment not found"});
        }

        const newReply = await Comment.create({
            comment: replyComment,
            blog_id: parentComment.blog_id,
            commented_by: req.user?._id,
            parent: id,
            blog_author: parentComment.blog_author
        })

        return res.status(200).json({message: "Reply added successfully", reply: newReply});

    } catch (error) {
        console.error(error);
        return res.status(500).json({message: "Error replying on comment"});
    }
}

const getRepliesForComments = async (req: customRequest, res: Response) => {
    try {
        const id = req.params.parentId

        const replies = await Comment.find({parent: id})
            .populate("commented_by", "personal_info.fullname personal_info.profile_img personal_info.username")
            .sort({createdAt: -1}); // latest first

        return res.status(200).json(replies);
        
    } catch (error) {
        console.error(error);
        return res.status(500).json({message: "Error fetching replies"});
    }
}

export { commentOnBlog, getAllComments, deleteComment, replyOnComment, updateComment, getRepliesForComments };