import mongoose, { Schema, Document, Model } from "mongoose";
import bcrypt from "bcrypt";


// Random profile img seeds
const profile_imgs_name_list: string[] = [
  "Garfield", "Tinkerbell", "Annie", "Loki", "Cleo", "Angel", "Bob", "Mia",
  "Coco", "Gracie", "Bear", "Bella", "Abby", "Harley", "Cali", "Leo",
  "Luna", "Jack", "Felix", "Kiki"
];

const profile_imgs_collections_list: string[] = [
  "notionists-neutral", "adventurer-neutral", "fun-emoji"
];

// 1️⃣ Define the TS interface (document shape)
export interface IUser extends Document {
  personal_info: {
    fullname: string;
    email: string;
    password: string;
    username: string;
    bio: string;
    profile_img: string;
  };
  social_links: {
    youtube?: string;
    instagram?: string;
    facebook?: string;
    twitter?: string;
    github?: string;
    website?: string;
  };
  account_info: {
    total_posts: number;
    total_reads: number;
  };
  google_auth: boolean;
  blogs: mongoose.Types.ObjectId[];
  joinedAt: Date; // from timestamps
  refresh_token?: string;
  verificationCode?: string;
  isVerified?: boolean;

  isPasswordCorrect(password: string): Promise<boolean> 
}

// 2️⃣ Create schema
const userSchema = new Schema<IUser>(
  {
    personal_info: {
      fullname: {
        type: String,
        lowercase: true,
        required: true,
        minlength: [3, "fullname must be 3 letters long"],
      },
      email: {
        type: String,
        required: true,
        lowercase: true,
        unique: true,
      },
      password: { type: String },
      username: {
        type: String,
        minlength: [3, "Username must be 3 letters long"],
        unique: true,
      },
      bio: {
        type: String,
        maxlength: [200, "Bio should not be more than 200"],
        default: "",
      },
      profile_img: {
        type: String,
        default: () => {
          return `https://api.dicebear.com/6.x/${
            profile_imgs_collections_list[
              Math.floor(Math.random() * profile_imgs_collections_list.length)
            ]
          }/svg?seed=${
            profile_imgs_name_list[
              Math.floor(Math.random() * profile_imgs_name_list.length)
            ]
          }`;
        },
      },
    },
    social_links: {
      youtube: { type: String, default: "" },
      instagram: { type: String, default: "" },
      facebook: { type: String, default: "" },
      twitter: { type: String, default: "" },
      github: { type: String, default: "" },
      website: { type: String, default: "" },
    },
    account_info: {
      total_posts: { type: Number, default: 0 },
      total_reads: { type: Number, default: 0 },
    },
    google_auth: {
      type: Boolean,
      default: false,
    },
    blogs: {
      type: [Schema.Types.ObjectId],
      ref: "Blog",
      default: [],
    },
    refresh_token: { type: String },
    verificationCode: { type: String },
    isVerified: { type: Boolean, default: false },
  },
  {
    timestamps: true,
  }
);

userSchema.pre("save", function (next) {

  const user = this as IUser;
  // Only hash the password if it has been modified (or is new)

  if (!user.isModified("personal_info.password")) {
    return next();
  }
  // Hash the password here and set it
  // For example, using bcrypt:
  // this.password = bcrypt.hashSync(this.password, saltRounds);

  bcrypt.hash(user.personal_info.password, 10, (err, hash) => {
    if (err) {
      return next(err);
    }
    user.personal_info.password = hash;
    next();
  })
})

userSchema.methods.isPasswordCorrect = async function(password: string) {
    return await bcrypt.compare(password,this.personal_info.password);
}


// 3️⃣ Export model with correct types
export const User: Model<IUser> = mongoose.model<IUser>("User", userSchema);
