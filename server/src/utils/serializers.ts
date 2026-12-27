import type { Project } from '../models/project.model.ts';
import type { Role } from '../models/constants.ts';
import type { Task } from '../models/task.model.ts';
import type { User } from '../models/user.model.ts';

export const toUserDto = (user: User) => ({
  id: String(user._id),
  name: user.name,
  email: user.email,
  avatarColor: user.avatarColor,
});

export const toProjectDto = (project: Project, role: Role) => ({
  id: String(project._id),
  name: project.name,
  key: project.key,
  role,
  memberCount: project.members.length,
});

export const toTaskDto = (task: Task) => ({
  id: String(task._id),
  projectId: String(task.projectId),
  ticketKey: task.ticketKey,
  title: task.title,
  description: task.description,
  status: task.status,
  priority: task.priority,
  labels: [...task.labels],
  assigneeId: task.assigneeId ? String(task.assigneeId) : null,
  dueDate: task.dueDate,
  position: task.position,
  createdBy: String(task.createdBy),
  createdAt: task.createdAt.toISOString(),
  updatedAt: task.updatedAt.toISOString(),
});
