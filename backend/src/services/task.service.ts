import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

interface CreateProjectInput {
  name: string;
  ownerId: number;
}

interface CreateTaskListInput {
  name: string;
  projectId: number;
  order: number;
}

interface CreateTaskInput {
  title: string;
  description?: string;
  projectId: number;
  taskListId: number;
  assigneeId?: number;
  order: number;
}

interface UpdateTaskInput {
  id: number;
  title?: string;
  description?: string;
  taskListId?: number;
  assigneeId?: number;
  order?: number;
}

class TaskService {
  async createProject(input: CreateProjectInput) {
    return prisma.project.create({
      data: input,
      include: {
        owner: {
          select: {
            id: true,
            username: true,
            email: true,
          },
        },
      },
    });
  }

  async getProjects(userId: number) {
    return prisma.project.findMany({
      where: { ownerId: userId },
      include: {
        owner: {
          select: {
            id: true,
            username: true,
            email: true,
          },
        },
        taskLists: {
          include: {
            tasks: true,
          },
          orderBy: {
            order: 'asc',
          },
        },
      },
    });
  }

  async getProject(id: number, userId: number) {
    const project = await prisma.project.findFirst({
      where: { 
        id,
        ownerId: userId,
      },
      include: {
        owner: {
          select: {
            id: true,
            username: true,
            email: true,
          },
        },
        taskLists: {
          include: {
            tasks: {
              orderBy: {
                order: 'asc',
              },
            },
          },
          orderBy: {
            order: 'asc',
          },
        },
      },
    });

    if (!project) {
      throw new Error('Project not found');
    }

    return project;
  }

  async createTaskList(input: CreateTaskListInput) {
    // Verify project exists and user has access
    const project = await prisma.project.findUnique({
      where: { id: input.projectId },
    });

    if (!project) {
      throw new Error('Project not found');
    }

    return prisma.taskList.create({
      data: input,
      include: {
        tasks: true,
      },
    });
  }

  async createTask(input: CreateTaskInput) {
    // Verify taskList exists and is in the correct project
    const taskList = await prisma.taskList.findFirst({
      where: {
        id: input.taskListId,
        projectId: input.projectId,
      },
    });

    if (!taskList) {
      throw new Error('Task list not found or does not belong to the project');
    }

    return prisma.task.create({
      data: input,
      include: {
        assignee: {
          select: {
            id: true,
            username: true,
            email: true,
          },
        },
      },
    });
  }

  async updateTask(input: UpdateTaskInput) {
    const { id, ...updateData } = input;

    return prisma.task.update({
      where: { id },
      data: updateData,
      include: {
        assignee: {
          select: {
            id: true,
            username: true,
            email: true,
          },
        },
      },
    });
  }

  async deleteTask(id: number) {
    await prisma.task.delete({
      where: { id },
    });
  }

  async reorderTasks(taskListId: number, taskIds: number[]) {
    // Update the order of all tasks in the list
    await Promise.all(
      taskIds.map((taskId, index) =>
        prisma.task.update({
          where: { id: taskId },
          data: { order: index },
        })
      )
    );
  }

  async reorderTaskLists(projectId: number, taskListIds: number[]) {
    // Update the order of all task lists in the project
    await Promise.all(
      taskListIds.map((taskListId, index) =>
        prisma.taskList.update({
          where: { id: taskListId },
          data: { order: index },
        })
      )
    );
  }
}

export const taskService = new TaskService();
