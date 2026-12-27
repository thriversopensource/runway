import type { Request, RequestHandler } from 'express';
import { isValidObjectId } from 'mongoose';
import type { Role } from '../models/constants.ts';
import { ProjectModel, type ProjectDocument } from '../models/project.model.ts';
import { TaskModel, type TaskDocument } from '../models/task.model.ts';
import { UserModel, type UserDocument } from '../models/user.model.ts';
import { forbidden, notFound, unauthorized } from '../utils/http-error.ts';
import { verifyToken } from '../utils/tokens.ts';

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      user?: UserDocument;
      project?: ProjectDocument;
      workspaceRole?: Role;
      task?: TaskDocument;
    }
  }
}

export const requireAuth: RequestHandler = async (req, _res, next) => {
  const [scheme, token] = (req.headers.authorization ?? '').split(' ');
  const userId = scheme === 'Bearer' && token ? verifyToken(token) : null;
  const user = userId ? await UserModel.findById(userId) : null;
  if (!user) throw unauthorized();
  req.user = user;
  next();
};

/** Loads :taskId so requireWorkspaceRole can resolve the workspace it belongs to. */
export const loadTask: RequestHandler = async (req, _res, next) => {
  const { taskId } = req.params;
  const task = isValidObjectId(taskId) ? await TaskModel.findById(taskId) : null;
  if (!task) throw notFound('Task');
  req.task = task;
  next();
};

/**
 * Allows the request only if the signed-in user has one of the given roles in the workspace
 * (from :projectId, or from the task set by loadTask). People outside the workspace get a 404,
 * so its existence is not revealed; members without the right role get a 403.
 */
export const requireWorkspaceRole =
  (...allowed: Role[]): RequestHandler =>
  async (req, _res, next) => {
    const resource = req.task ? 'Task' : 'Workspace';
    const projectId = req.task?.projectId ?? req.params['projectId'];
    const project = isValidObjectId(projectId) ? await ProjectModel.findById(projectId) : null;
    const member = project?.members.find((m) => m.userId.equals(currentUser(req)._id));
    if (!project || !member) throw notFound(resource);
    if (!allowed.includes(member.role)) throw forbidden();
    req.project = project;
    req.workspaceRole = member.role;
    next();
  };

function required<T>(value: T | undefined, name: string): T {
  if (value === undefined) throw new Error(`req.${name} is missing: check the route's middleware order`);
  return value;
}

export const currentUser = (req: Request) => required(req.user, 'user');
export const currentProject = (req: Request) => required(req.project, 'project');
export const currentRole = (req: Request) => required(req.workspaceRole, 'workspaceRole');
export const currentTask = (req: Request) => required(req.task, 'task');
