import type { RequestHandler } from 'express';
import { isValidObjectId, Types, type QueryFilter } from 'mongoose';
import { z } from 'zod';
import { currentProject, currentTask, currentUser } from '../middleware/auth.ts';
import { LABELS, PRIORITIES, STATUSES } from '../models/constants.ts';
import { ProjectModel, type ProjectDocument } from '../models/project.model.ts';
import { TaskModel, type Task } from '../models/task.model.ts';
import { UserModel } from '../models/user.model.ts';
import { HttpError, notFound } from '../utils/http-error.ts';
import { respaceIfCrowded, topOfColumn } from '../utils/positions.ts';
import { toTaskDto } from '../utils/serializers.ts';

const objectId = z.string().refine((value) => isValidObjectId(value), 'Must be a valid id.');

const taskFields = {
  title: z.string().trim().min(1, 'Enter a title.').max(200),
  description: z.string().max(50_000),
  status: z.enum(STATUSES),
  priority: z.enum(PRIORITIES),
  labels: z.array(z.enum(LABELS)).transform((labels) => [...new Set(labels)]),
  assigneeId: objectId.nullable(),
  dueDate: z.iso.date('Use the format YYYY-MM-DD.').nullable(),
};

export const createTaskSchema = z.strictObject({
  title: taskFields.title,
  description: taskFields.description.default(''),
  status: taskFields.status.default('todo'),
  priority: taskFields.priority.default('P2'),
  labels: taskFields.labels.default([]),
  assigneeId: taskFields.assigneeId.default(null),
  dueDate: taskFields.dueDate.default(null),
});

export const updateTaskSchema = z
  .strictObject({ ...taskFields, position: z.number() })
  .partial()
  .refine((changes) => Object.keys(changes).length > 0, 'Provide at least one field to update.');

const listQuerySchema = z.object({
  q: z.string().trim().max(200).optional(),
  status: z.enum(STATUSES).optional(),
  priority: z.enum(PRIORITIES).optional(),
  label: z.enum(LABELS).optional(),
  assigneeId: objectId.optional(),
});

/** Treats "?status=" the same as leaving the parameter out. */
const withoutBlanks = (query: object) => Object.fromEntries(Object.entries(query).filter(([, value]) => value !== ''));

function assertAssignable(project: ProjectDocument, assigneeId: string | null | undefined): void {
  if (assigneeId && !project.members.some((m) => String(m.userId) === assigneeId)) {
    throw new HttpError(400, 'INVALID_ASSIGNEE', 'The assignee must be a member of this workspace.');
  }
}

export const listTasks: RequestHandler = async (req, res) => {
  const project = currentProject(req);
  const { q, status, priority, label, assigneeId } = listQuerySchema.parse(withoutBlanks(req.query));

  const filter: QueryFilter<Task> = { projectId: project._id };
  if (status) filter.status = status;
  if (priority) filter.priority = priority;
  if (label) filter.labels = label;
  if (assigneeId) filter.assigneeId = new Types.ObjectId(assigneeId);
  if (q) {
    const pattern = new RegExp(RegExp.escape(q), 'i');
    const people = await UserModel.find({ _id: { $in: project.members.map((m) => m.userId) }, name: pattern })
      .select('_id')
      .lean();
    filter.$or = [
      { ticketKey: pattern },
      { title: pattern },
      { labels: pattern },
      { assigneeId: { $in: people.map((person) => person._id) } },
    ];
  }

  const tasks = await TaskModel.find(filter).sort({ position: 1, _id: 1 }).lean();
  res.json({ tasks: tasks.map(toTaskDto) });
};

export const createTask: RequestHandler = async (req, res) => {
  const input = req.body as z.infer<typeof createTaskSchema>;
  const project = currentProject(req);
  assertAssignable(project, input.assigneeId);
  const position = await topOfColumn(project._id, input.status);

  // $inc is atomic, so concurrent creates never receive the same ticket number.
  const counted = await ProjectModel.findByIdAndUpdate(
    project._id,
    { $inc: { taskCounter: 1 } },
    { returnDocument: 'after' },
  );
  if (!counted) throw notFound('Workspace');

  const task = await TaskModel.create({
    ...input,
    assigneeId: input.assigneeId ? new Types.ObjectId(input.assigneeId) : null,
    projectId: project._id,
    ticketKey: `${counted.key}-${counted.taskCounter}`,
    position,
    createdBy: currentUser(req)._id,
  });
  res.status(201).json({ task: toTaskDto(task) });
};

export const getTask: RequestHandler = (req, res) => {
  res.json({ task: toTaskDto(currentTask(req)) });
};

export const updateTask: RequestHandler = async (req, res) => {
  const changes = req.body as z.infer<typeof updateTaskSchema>;
  const task = currentTask(req);
  assertAssignable(currentProject(req), changes.assigneeId);

  if (changes.position === undefined && changes.status && changes.status !== task.status) {
    changes.position = await topOfColumn(task.projectId, changes.status);
  }

  const updated = await TaskModel.findByIdAndUpdate(
    task._id,
    { $set: changes },
    { returnDocument: 'after', runValidators: true },
  );
  if (!updated) throw notFound('Task');

  // When a column is re-spaced every card in it moves, so the client is told to reload.
  const respaced =
    changes.position !== undefined && (await respaceIfCrowded(updated.projectId, updated.status, updated.position));
  const current = respaced ? await TaskModel.findById(updated._id) : updated;
  if (!current) throw notFound('Task');
  res.json({ task: toTaskDto(current), respaced });
};

export const deleteTask: RequestHandler = async (req, res) => {
  await currentTask(req).deleteOne();
  res.status(204).end();
};
