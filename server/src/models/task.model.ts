import { model, Schema, type HydratedDocument, type Types } from 'mongoose';
import { LABELS, PRIORITIES, STATUSES, type Label, type Priority, type Status } from './constants.ts';

export interface Task {
  _id: Types.ObjectId;
  projectId: Types.ObjectId;
  ticketKey: string;
  title: string;
  description: string;
  status: Status;
  priority: Priority;
  labels: Label[];
  assigneeId: Types.ObjectId | null;
  /** Calendar date as YYYY-MM-DD, so a due date never shifts between time zones. */
  dueDate: string | null;
  position: number;
  createdBy: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}
export type TaskDocument = HydratedDocument<Task>;

const taskSchema = new Schema<Task>(
  {
    projectId: { type: Schema.Types.ObjectId, ref: 'Project', required: true },
    ticketKey: { type: String, required: true },
    title: { type: String, required: true, trim: true, maxlength: 200 },
    description: { type: String, default: '' },
    status: { type: String, enum: STATUSES, required: true, default: 'todo' },
    priority: { type: String, enum: PRIORITIES, required: true, default: 'P2' },
    labels: { type: [{ type: String, enum: LABELS }], default: [] },
    assigneeId: { type: Schema.Types.ObjectId, ref: 'User', default: null },
    dueDate: { type: String, default: null },
    position: { type: Number, required: true },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true },
);
taskSchema.index({ projectId: 1, ticketKey: 1 }, { unique: true });
taskSchema.index({ projectId: 1, status: 1, position: 1 });
taskSchema.index({ projectId: 1, priority: 1, assigneeId: 1 });

export const TaskModel = model<Task>('Task', taskSchema);
