// id string
// comment type string
// blog_id objectId blogs
// blog_author objectId blogs
// isReplied boolean
// parent objectId comment
// children objectId comment
// commented_by objectId users

import mongoose, { Schema, Document, Model } from "mongoose";

export interface IComment extends Document {
    comment: string;
    blog_id: Schema.Types.ObjectId;
    blog_author: Schema.Types.ObjectId;
    parent: Schema.Types.ObjectId;
    commented_by: Schema.Types.ObjectId;
}

const commentSchema = new Schema<IComment>(
    {
        comment: {
            type: String,
            required: true,
        },
        blog_id: {
            type: Schema.Types.ObjectId,
            required: true,
            ref: "Blog",
        },
        blog_author: {
            type: Schema.Types.ObjectId,
            required: true,
            ref: "User",
        },
        parent: {
            type: Schema.Types.ObjectId,
            ref: "Comment",
            default: null,
        },
        commented_by: {
            type: Schema.Types.ObjectId,
            required: true,
            ref: "User",
        },
    },
    {
        timestamps: true,
    }
);

export const Comment: Model<IComment> = mongoose.model<IComment>(
    "Comment",
    commentSchema
);