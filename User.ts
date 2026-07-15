import { Schema, model, models, Document, Model } from "mongoose";
import bcrypt from "bcryptjs";

export type UserRole = "super_admin" | "auction_manager" | "team_owner" | "viewer";

export interface IUser extends Document {
  name: string;
  email: string;
  password: string;
  role: UserRole;
  avatar?: string;
  team?: Schema.Types.ObjectId; // set when role === team_owner
  phone?: string;
  isActive: boolean;
  lastLogin?: Date;
  refreshTokenVersion: number; // bump to invalidate all refresh tokens
  createdAt: Date;
  updatedAt: Date;
  comparePassword(candidate: string): Promise<boolean>;
}

const UserSchema = new Schema<IUser>(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    password: { type: String, required: true, minlength: 8, select: false },
    role: {
      type: String,
      enum: ["super_admin", "auction_manager", "team_owner", "viewer"],
      default: "viewer",
      index: true,
    },
    avatar: { type: String, default: "" },
    team: { type: Schema.Types.ObjectId, ref: "Team", default: null },
    phone: { type: String, default: "" },
    isActive: { type: Boolean, default: true },
    lastLogin: { type: Date },
    refreshTokenVersion: { type: Number, default: 0 },
  },
  { timestamps: true }
);

UserSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();
  const salt = await bcrypt.genSalt(12);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

UserSchema.methods.comparePassword = function (candidate: string) {
  return bcrypt.compare(candidate, this.password);
};

const User: Model<IUser> = models.User || model<IUser>("User", UserSchema);
export default User;
