'use client';

import { useQuery } from '@tanstack/react-query';
import { useParams, useRouter } from 'next/navigation';
import { TaskBoard } from '@/app/components/molecules/TaskBoard';
import api from '@/app/config/api.config';
import { Project } from '@/app/types';
import Link from 'next/link';
import { useAuthStore } from '@/app/stores/auth.store';
import { useEffect } from 'react';

export default function ProjectPage() {
  const { id } = useParams();
  const router = useRouter();
  const { user } = useAuthStore();
  const projectId = Array.isArray(id) ? Number(id[0]) : Number(id);

  useEffect(() => {
    if (!user) {
      router.push('/auth/login');
    }
  }, [user, router]);

  const { data: project, isLoading, isError } = useQuery({
    queryKey: ['project', projectId],
    queryFn: async () => {
      const response = await api.get<{ data: Project }>(`/tasks/projects/${projectId}`);
      return response.data.data;
    },
    enabled: !!projectId && !!user,
  });

  if (!user) {
    return null; // Akan di-redirect oleh useEffect
  }

  if (isLoading) {
    return <div className="flex justify-center items-center h-screen text-gray-800 dark:text-gray-200">Loading project...</div>;
  }

  if (isError || !project) {
    return <div className="flex justify-center items-center h-screen text-gray-800 dark:text-gray-200">Project not found or you don&apos;t have access.</div>;
  }

  // FIX: Sekarang 'project' dijamin ada di sini
  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-900">
      <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">{project.name}</h1>
            <Link
              href="/main/dashboard"
              className="inline-flex items-center px-4 py-2 border border-gray-300 dark:border-gray-600 shadow-sm text-sm font-medium rounded-md text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600"
            >
              Back to Dashboard
            </Link>
          </div>
        </div>
      </div>
      {/* 'project' di sini sudah tidak mungkin undefined */}
      <TaskBoard project={project} />
    </div>
  );
}