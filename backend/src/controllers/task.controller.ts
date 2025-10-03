import { Response } from 'express';
import { taskService } from '../services/task.service';
import { AuthenticatedRequest } from '../interfaces/request.interface';

class TaskController {
  async createProject(req: AuthenticatedRequest, res: Response) {
    try {
      const { name } = req.body;
      const ownerId = req.user?.id;

      if (!ownerId) {
        throw new Error('User not authenticated');
      }

      const project = await taskService.createProject({
        name,
        ownerId,
      });

      res.status(201).json({
        success: true,
        data: project,
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        message: error instanceof Error ? error.message : 'Failed to create project',
      });
    }
  }

  async getProjects(req: AuthenticatedRequest, res: Response) {
    try {
      const userId = req.user?.id;

      if (!userId) {
        throw new Error('User not authenticated');
      }

      const projects = await taskService.getProjects(userId);

      res.status(200).json({
        success: true,
        data: projects,
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        message: error instanceof Error ? error.message : 'Failed to get projects',
      });
    }
  }

  async getProject(req: AuthenticatedRequest, res: Response) {
    try {
      const { id } = req.params;
      const userId = req.user?.id;

      if (!userId) {
        throw new Error('User not authenticated');
      }

      const project = await taskService.getProject(Number(id), userId);

      res.status(200).json({
        success: true,
        data: project,
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        message: error instanceof Error ? error.message : 'Failed to get project',
      });
    }
  }

  async createTaskList(req: AuthenticatedRequest, res: Response) {
    try {
      const { name, projectId, order } = req.body;

      const taskList = await taskService.createTaskList({
        name,
        projectId: Number(projectId),
        order,
      });

      res.status(201).json({
        success: true,
        data: taskList,
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        message: error instanceof Error ? error.message : 'Failed to create task list',
      });
    }
  }

  async createTask(req: AuthenticatedRequest, res: Response) {
    try {
      const { title, description, projectId, taskListId, assigneeId, order } = req.body;

      const task = await taskService.createTask({
        title,
        description,
        projectId: Number(projectId),
        taskListId: Number(taskListId),
        assigneeId: assigneeId ? Number(assigneeId) : undefined,
        order,
      });

      res.status(201).json({
        success: true,
        data: task,
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        message: error instanceof Error ? error.message : 'Failed to create task',
      });
    }
  }

  async updateTask(req: AuthenticatedRequest, res: Response) {
    try {
      const { id } = req.params;
      const { title, description, taskListId, assigneeId, order } = req.body;

      const task = await taskService.updateTask({
        id: Number(id),
        title,
        description,
        taskListId: taskListId ? Number(taskListId) : undefined,
        assigneeId: assigneeId ? Number(assigneeId) : undefined,
        order,
      });

      res.status(200).json({
        success: true,
        data: task,
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        message: error instanceof Error ? error.message : 'Failed to update task',
      });
    }
  }

  async deleteTask(req: AuthenticatedRequest, res: Response) {
    try {
      const { id } = req.params;

      await taskService.deleteTask(Number(id));

      res.status(200).json({
        success: true,
        message: 'Task deleted successfully',
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        message: error instanceof Error ? error.message : 'Failed to delete task',
      });
    }
  }

  async reorderTasks(req: AuthenticatedRequest, res: Response) {
    try {
      const { taskListId, taskIds } = req.body;

      await taskService.reorderTasks(Number(taskListId), taskIds.map(Number));

      res.status(200).json({
        success: true,
        message: 'Tasks reordered successfully',
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        message: error instanceof Error ? error.message : 'Failed to reorder tasks',
      });
    }
  }

  async reorderTaskLists(req: AuthenticatedRequest, res: Response) {
    try {
      const { projectId, taskListIds } = req.body;

      await taskService.reorderTaskLists(Number(projectId), taskListIds.map(Number));

      res.status(200).json({
        success: true,
        message: 'Task lists reordered successfully',
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        message: error instanceof Error ? error.message : 'Failed to reorder task lists',
      });
    }
  }
}

export const taskController = new TaskController();