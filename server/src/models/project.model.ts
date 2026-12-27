import { model, Schema, type HydratedDocument, type Types } from 'mongoose';
import { ROLES, type Role } from './constants.ts';

export interface ProjectMember {
  userId: Types.ObjectId;
  role: Role;
  joinedAt: Date;
}

/** A project is what the UI calls a workspace. */
export interface Project {
  _id: Types.ObjectId;
  name: string;
  key: string;
  taskCounter: number;
  members: ProjectMember[];
  createdAt: Date;
  updatedAt: Date;
}
export type ProjectDocument = HydratedDocument<Project>;

const memberSchema = new Schema<ProjectMember>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    role: { type: String, enum: ROLES, required: true },
    joinedAt: { type: Date, required: true, default: () => new Date() },
  },
  { _id: false },
);

const projectSchema = new Schema<Project>(
  {
    name: { type: String, required: true, trim: true, maxlength: 60 },
    key: { type: String, required: true, unique: true, uppercase: true, match: /^[A-Z][A-Z0-9]{1,4}$/ },
    taskCounter: { type: Number, required: true, default: 100 },
    members: { type: [memberSchema], required: true },
  },
  { timestamps: true },
);
projectSchema.index({ 'members.userId': 1 });

export const ProjectModel = model<Project>('Project', projectSchema);
