export type Role = 'USER' | 'ADMIN';

export interface User {
  id: number;
  username: string;
  email: string;
  role: Role;
}

export interface Task {
  id: number;
  title: string;
  description?: string;
  order: number;
  projectId: number;
  taskListId: number;
  assignee?: User;
  assigneeId?: number;
  createdAt: string;
  updatedAt: string;
}

export interface TaskList {
  id: number;
  name: string;
  projectId: number;
  order: number;
  tasks: Task[];
  createdAt: string;
  updatedAt: string;
}

export interface Project {
  id: number;
  name: string;
  ownerId: number;
  owner: User;
  taskLists: TaskList[];
  tasks: Task[];
  createdAt: string;
  updatedAt: string;
}