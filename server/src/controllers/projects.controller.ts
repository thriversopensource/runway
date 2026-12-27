import type { RequestHandler } from 'express';
import { isValidObjectId, Types } from 'mongoose';
import { z } from 'zod';
import { currentProject, currentUser } from '../middleware/auth.ts';
import { ROLES } from '../models/constants.ts';
import { ProjectModel, type ProjectMember } from '../models/project.model.ts';
import { TaskModel } from '../models/task.model.ts';
import { UserModel, type User } from '../models/user.model.ts';
import { conflict, HttpError, notFound } from '../utils/http-error.ts';
import { toProjectDto, toUserDto } from '../utils/serializers.ts';

export const createProjectSchema = z.strictObject({
  name: z.string().trim().min(1, 'Enter a workspace name.').max(60),
  key: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^[A-Z][A-Z0-9]{1,4}$/, 'Use 2–5 letters or digits, starting with a letter.'),
});

export const addMemberSchema = z.strictObject({
  email: z.string().trim().toLowerCase().pipe(z.email('Enter a valid email address.')),
  role: z.enum(ROLES).default('Member'),
});

export const updateMemberSchema = z.strictObject({ role: z.enum(ROLES) });

const toMemberDto = (member: ProjectMember, user: User) => ({
  ...toUserDto(user),
  role: member.role,
  joinedAt: member.joinedAt.toISOString(),
});

export const listProjects: RequestHandler = async (req, res) => {
  const user = currentUser(req);
  const projects = await ProjectModel.find({ 'members.userId': user._id }).sort({ createdAt: 1 }).lean();
  res.json({
    projects: projects.flatMap((project) => {
      const member = project.members.find((m) => m.userId.equals(user._id));
      return member ? [toProjectDto(project, member.role)] : [];
    }),
  });
};

/** Anyone signed in can create a workspace; they become its Admin. */
export const createProject: RequestHandler = async (req, res) => {
  const { name, key } = req.body as z.infer<typeof createProjectSchema>;
  const project = await ProjectModel.create({
    name,
    key,
    members: [{ userId: currentUser(req)._id, role: 'Admin', joinedAt: new Date() }],
  }).catch((err: unknown) => {
    throw (err as { code?: unknown }).code === 11000
      ? conflict('KEY_TAKEN', `The key ${key} is already used by another workspace.`)
      : err;
  });
  res.status(201).json({ project: toProjectDto(project, 'Admin') });
};

export const listMembers: RequestHandler = async (req, res) => {
  const { members } = currentProject(req);
  const users = await UserModel.find({ _id: { $in: members.map((m) => m.userId) } }).lean();
  const byId = new Map(users.map((user) => [String(user._id), user]));
  res.json({
    members: members.flatMap((member) => {
      const user = byId.get(String(member.userId));
      return user ? [toMemberDto(member, user)] : [];
    }),
  });
};

export const addMember: RequestHandler = async (req, res) => {
  const { email, role } = req.body as z.infer<typeof addMemberSchema>;
  const user = await UserModel.findOne({ email });
  if (!user) {
    throw new HttpError(404, 'USER_NOT_FOUND', `No Runway account uses ${email}. Ask them to register first.`);
  }
  const member: ProjectMember = { userId: user._id, role, joinedAt: new Date() };
  // The filter keeps two simultaneous invites from adding the same person twice.
  const { modifiedCount } = await ProjectModel.updateOne(
    { _id: currentProject(req)._id, 'members.userId': { $ne: user._id } },
    { $push: { members: member } },
  );
  if (modifiedCount === 0) throw conflict('ALREADY_MEMBER', `${user.name} is already in this workspace.`);
  res.status(201).json({ member: toMemberDto(member, user) });
};

/** Matches only while someone other than this user is an Admin, so a workspace cannot lose its last one. */
const anotherAdminExists = (userId: Types.ObjectId) => ({
  members: { $elemMatch: { role: 'Admin', userId: { $ne: userId } } },
});
const lastAdmin = () => conflict('LAST_ADMIN', 'A workspace needs at least one Admin. Promote someone else first.');

export const updateMember: RequestHandler = async (req, res) => {
  const { role } = req.body as z.infer<typeof updateMemberSchema>;
  const project = currentProject(req);
  const { userId, member } = findMember(project.members, req.params['userId']);

  const { matchedCount } = await ProjectModel.updateOne(
    { _id: project._id, 'members.userId': userId, ...(role === 'Admin' ? {} : anotherAdminExists(userId)) },
    { $set: { 'members.$[target].role': role } },
    { arrayFilters: [{ 'target.userId': userId }] },
  );
  if (matchedCount === 0) throw lastAdmin();

  const user = await UserModel.findById(userId);
  if (!user) throw notFound('Member');
  res.json({ member: toMemberDto({ userId, role, joinedAt: member.joinedAt }, user) });
};

export const removeMember: RequestHandler = async (req, res) => {
  const project = currentProject(req);
  const { userId } = findMember(project.members, req.params['userId']);

  const { matchedCount } = await ProjectModel.updateOne(
    { _id: project._id, ...anotherAdminExists(userId) },
    { $pull: { members: { userId } } },
  );
  if (matchedCount === 0) throw lastAdmin();

  await TaskModel.updateMany({ projectId: project._id, assigneeId: userId }, { $set: { assigneeId: null } });
  res.status(204).end();
};

function findMember(members: ProjectMember[], id: unknown) {
  const member = isValidObjectId(id) ? members.find((m) => String(m.userId) === id) : undefined;
  if (!member) throw notFound('Member');
  return { member, userId: new Types.ObjectId(String(member.userId)) };
}
