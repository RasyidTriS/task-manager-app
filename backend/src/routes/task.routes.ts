import { Router } from 'express';
import { taskController } from '../controllers/task.controller';
import { authenticate } from '../middlewares/authenticate.middleware';

const router = Router();

// Semua rute di bawah ini memerlukan otentikasi
router.use(authenticate);

// Rute untuk Project
router.post('/projects', taskController.createProject.bind(taskController));
router.get('/projects', taskController.getProjects.bind(taskController));
router.get('/projects/:id', taskController.getProject.bind(taskController));

// Rute untuk Task List
router.post('/tasklists', taskController.createTaskList.bind(taskController));
router.post(
  '/tasklists/reorder',
  taskController.reorderTaskLists.bind(taskController)
);

// Rute untuk Task (INI YANG DIPERBAIKI)
router.post('/', taskController.createTask.bind(taskController)); // Sebelumnya: '/tasks'
router.put('/:id', taskController.updateTask.bind(taskController)); // Sebelumnya: '/tasks/:id'
router.delete('/:id', taskController.deleteTask.bind(taskController)); // Sebelumnya: '/tasks/:id'
router.post('/reorder', taskController.reorderTasks.bind(taskController)); // Sebelumnya: '/tasks/reorder'

export const taskRouter = router;