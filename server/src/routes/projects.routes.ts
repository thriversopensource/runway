import { Router } from 'express';
import {
  addMember,
  addMemberSchema,
  createProject,
  createProjectSchema,
  listMembers,
  listProjects,
  removeMember,
  updateMember,
  updateMemberSchema,
} from '../controllers/projects.controller.ts';
import { createTask, createTaskSchema, listTasks } from '../controllers/tasks.controller.ts';
import { requireAuth, requireWorkspaceRole } from '../middleware/auth.ts';
import { validateBody } from '../middleware/validate.ts';

const anyRole = requireWorkspaceRole('Admin', 'Member', 'Viewer');
const canEdit = requireWorkspaceRole('Admin', 'Member');
const adminOnly = requireWorkspaceRole('Admin');

export const projectRoutes = Router();
projectRoutes.use(requireAuth);

projectRoutes.get('/', listProjects);
projectRoutes.post('/', validateBody(createProjectSchema), createProject);

projectRoutes.get('/:projectId/members', anyRole, listMembers);
projectRoutes.post('/:projectId/members', adminOnly, validateBody(addMemberSchema), addMember);
projectRoutes.patch('/:projectId/members/:userId', adminOnly, validateBody(updateMemberSchema), updateMember);
projectRoutes.delete('/:projectId/members/:userId', adminOnly, removeMember);

projectRoutes.get('/:projectId/tasks', anyRole, listTasks);
projectRoutes.post('/:projectId/tasks', canEdit, validateBody(createTaskSchema), createTask);
