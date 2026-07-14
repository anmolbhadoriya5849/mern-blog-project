
// blog_id type string
// title type string
// banner type string cloudinary URL
// des type string
// content type []
// tags type [string]
// author objectId users
// comment objectId comment
// activity total [like,comment,reads,parentComment]
// draft boolean false

import mongoose, { Schema, Document, Model } from "mongoose";

export interface IBlog extends Document {
  blog_id: string;
  title: string;
  banner: string; // Cloudinary URL
  des: string;
  content: string[]; // or more detailed structure if needed
  tags: string[];
  author: Schema.Types.ObjectId;
  comments: Schema.Types.ObjectId[]; // multiple comments
  activity: {
    likes: number;
    likedBy: Schema.Types.ObjectId[];
    comments: number;
    reads: number;
    parentComments: number;
  };
  draft: boolean;
}

const blogSchema = new Schema<IBlog>(
  {
    blog_id: {
      type: String,
      required: true,
      unique: true,
    },
    title: {
      type: String,
      required: true,
    },
    banner: {
      type: String, // Cloudinary URL
    },
    des: {
      type: String,
      required: true,
    },
    content: {
      type: [String], // simple case: array of strings
      required: true,
    },
    tags: {
      type: [String],
    },
    author: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    comments: [
      {
        type: Schema.Types.ObjectId,
        ref: "Comment",
      },
    ],
    activity: {
      likes: { type: Number, default: 0 },
      likedBy: [{ type: Schema.Types.ObjectId, ref: "User" }],
      comments: { type: Number, default: 0 },
      reads: { type: Number, default: 0 },
      parentComments: { type: Number, default: 0 },
    },
    draft: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

export const Blog: Model<IBlog> =
  mongoose.models.Blog || mongoose.model<IBlog>("Blog", blogSchema);