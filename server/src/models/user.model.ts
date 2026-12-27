import { model, Schema, type HydratedDocument, type Types } from 'mongoose';
import { AVATAR_COLORS, type AvatarColor } from './constants.ts';

export interface User {
  _id: Types.ObjectId;
  name: string;
  email: string;
  passwordHash: string;
  avatarColor: AvatarColor;
  createdAt: Date;
  updatedAt: Date;
}
export type UserDocument = HydratedDocument<User>;

const userSchema = new Schema<User>(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true, select: false },
    avatarColor: { type: String, enum: AVATAR_COLORS, required: true, default: 'cobalt' },
  },
  { timestamps: true },
);

export const UserModel = model<User>('User', userSchema);
