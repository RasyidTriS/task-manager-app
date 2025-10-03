'use client';

import { useAuthStore } from '@/app/stores/auth.store';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import Link from 'next/link';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import api from '@/app/config/api.config';
import { Project } from '@/app/types';

const sampleProjects: Project[] = [
  {
    id: 1, name: 'Sample Project (Guest Mode)', ownerId: 0, owner: { id: 0, username: 'guest', email: '', role: 'USER' }, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), tasks: [],
    taskLists: [
      {
        id: 1, name: 'To Do', projectId: 1, order: 0, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
        tasks: [
          { id: 1, title: 'Sample Task 1', description: 'This is a sample task.', order: 0, projectId: 1, taskListId: 1, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
          { id: 2, title: 'Sample Task 2', description: 'This is another sample task.', order: 1, projectId: 1, taskListId: 1, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
        ],
      },
      {
        id: 2, name: 'In Progress', projectId: 1, order: 1, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
        tasks: [
          { id: 3, title: 'Sample Task 3', description: 'This task is in progress.', order: 0, projectId: 1, taskListId: 2, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
        ],
      },
    ],
  },
];

export default function DashboardPage() {
  const { user, logout } = useAuthStore();
  const router = useRouter();
  const [isCreatingProject, setIsCreatingProject] = useState(false);
  const [newProjectName, setNewProjectName] = useState('');
  const queryClient = useQueryClient();

  const { data: projects, isLoading } = useQuery({
    queryKey: ['projects'],
    queryFn: async () => {
      const response = await api.get<{ data: Project[] }>('/tasks/projects');
      return response.data.data;
    },
    enabled: !!user,
  });

  const createProjectMutation = useMutation({
    mutationFn: async (name: string) => {
      const response = await api.post('/tasks/projects', { name });
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      setIsCreatingProject(false);
      setNewProjectName('');
    },
  });

  const displayProjects = user ? projects : sampleProjects;

  const getTotalTasks = (project: Project) => {
    if (!project.taskLists) return 0;
    return project.taskLists.reduce(
      (acc, list) => acc + (list.tasks?.length || 0),
      0
    );
  };

  const handleLogout = () => {
    logout();
    router.push('/auth/login');
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-gray-900">Task Manager</h1>
          {user ? (
            <div className="flex items-center space-x-4">
              <span className="text-gray-600">Welcome, {user.username}!</span>
              <button onClick={handleLogout} className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-md hover:bg-red-700 transition-colors">
                Logout
              </button>
            </div>
          ) : (
             <Link href="/auth/login" className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 transition-colors">
                Login / Register
             </Link>
          )}
        </div>
      </header>
      <main className="py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center mb-8">
            <h2 className="text-3xl font-bold text-gray-900">{user ? "Your Projects" : "Sample Projects"}</h2>
            {user && !isCreatingProject && (
              <button onClick={() => setIsCreatingProject(true)} className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors">
                Create New Project
              </button>
            )}
            {user && isCreatingProject && (
              <div className="flex space-x-2">
                <input
                  type="text"
                  value={newProjectName}
                  onChange={(e) => setNewProjectName(e.target.value)}
                  placeholder="Project name"
                  className="px-4 py-2 border rounded-lg"
                />
                <button
                  onClick={() => createProjectMutation.mutate(newProjectName)}
                  disabled={!newProjectName || createProjectMutation.isPending}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:bg-gray-400"
                >
                  {createProjectMutation.isPending ? 'Saving...' : 'Save'}
                </button>
                <button onClick={() => setIsCreatingProject(false)} className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors">
                  Cancel
                </button>
              </div>
            )}
          </div>

          {!user && (
            <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg text-blue-800">
              <p>👋 Ini adalah mode tamu. Untuk membuat dan mengelola proyek Anda, silakan <Link href="/auth/login" className="font-bold underline">login</Link>.</p>
            </div>
          )}

          {isLoading && user ? (
            <p>Loading projects...</p>
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {displayProjects?.map((project) => (
                <Link
                  key={project.id}
                  href={user ? `/main/project/${project.id}` : '#'}
                  className={`block p-6 bg-white rounded-lg border border-gray-200 shadow-sm transition-all ${user ? 'hover:shadow-md hover:border-blue-500' : 'cursor-not-allowed'}`}
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <h2 className="text-xl font-semibold text-gray-900 mb-2">{project.name}</h2>
                    </div>
                    <span className="px-2 py-1 text-sm font-medium bg-blue-100 text-blue-800 rounded-full">
                      {getTotalTasks(project)} tasks
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}