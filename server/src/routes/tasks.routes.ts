import { Router } from 'express';
import { deleteTask, getTask, updateTask, updateTaskSchema } from '../controllers/tasks.controller.ts';
import { loadTask, requireAuth, requireWorkspaceRole } from '../middleware/auth.ts';
import { validateBody } from '../middleware/validate.ts';

export const taskRoutes = Router();
taskRoutes.use(requireAuth);

taskRoutes.get('/:taskId', loadTask, requireWorkspaceRole('Admin', 'Member', 'Viewer'), getTask);
taskRoutes.patch(
  '/:taskId',
  loadTask,
  requireWorkspaceRole('Admin', 'Member'),
  validateBody(updateTaskSchema),
  updateTask,
);
taskRoutes.delete('/:taskId', loadTask, requireWorkspaceRole('Admin'), deleteTask);
