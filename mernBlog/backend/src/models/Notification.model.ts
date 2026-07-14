// type array [like,comment reply]
//   blog objectId blogs
//   notification_for objectId users
//   user objectId users
//   comment objectId comments
//   reply objectId comments
//   replied_on_comments objectId comments
//   seen boolean false
//   createdAt
//   updatedAt

import mongoose, { Schema, Document, Model } from "mongoose";

export interface INotification extends Document {
    type: string
    blog: Schema.Types.ObjectId
    notification_for: Schema.Types.ObjectId
    sender: Schema.Types.ObjectId
    comment: Schema.Types.ObjectId
    reply: Schema.Types.ObjectId
    replied_on_comments: Schema.Types.ObjectId
    seen: boolean
}

const notificationSchema = new Schema<INotification>(
    {
        type: {
            type: String,
            enum: ["like", "comment", "reply"],
            required: true,
        },
        blog: {
            type: Schema.Types.ObjectId,
            ref: "Blog",
        },
        notification_for: { // user who get the notification
            type: Schema.Types.ObjectId,
            ref: "User",
        },
        sender: { // user who send the notification
            type: Schema.Types.ObjectId,
            ref: "User",
        },
        comment: {
            type: Schema.Types.ObjectId,
            ref: "Comment",
        },
        reply: {
            type: Schema.Types.ObjectId,
            ref: "Comment",
        },
        replied_on_comments: {
            type: Schema.Types.ObjectId,
            ref: "Comment",
        },
        seen: {
            type: Boolean,
            default: false,
        },
    },
    {
        timestamps: true,
    }
)

export const Notification: Model<INotification> = mongoose.model<INotification>("Notification", notificationSchema);