'use client';

import React, { useState, useEffect } from 'react';
import {
  DragDropContext,
  Draggable,
  Droppable,
  DropResult,
  DraggableProvided,
  DroppableProvided
} from '@hello-pangea/dnd';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { TaskList as TaskListComponent } from './TaskList';
import { Project, Task, TaskList } from '@/app/types';
import api from '@/app/config/api.config';
import { AddTaskModal } from './AddTaskModal';
import { EditTaskModal } from './EditTaskModal';
import axios from 'axios';

interface TaskBoardProps {
  project: Project;
}

export function TaskBoard({ project }: TaskBoardProps) {
  const queryClient = useQueryClient();
  const [isAddingTaskList, setIsAddingTaskList] = useState(false);
  const [newTaskListName, setNewTaskListName] = useState('');
  const [isAddTaskModalOpen, setIsAddTaskModalOpen] = useState(false);
  const [selectedTaskListId, setSelectedTaskListId] = useState<number | null>(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [taskToEdit, setTaskToEdit] = useState<Task | null>(null);
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  // --- MUTATIONS ---

  const createTaskListMutation = useMutation({
    mutationFn: (name: string) =>
      api.post('/tasks/tasklists', {
        name,
        projectId: project.id,
        order: project.taskLists.length,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['project', project.id] });
      setIsAddingTaskList(false);
      setNewTaskListName('');
    },
    onError: (error: unknown) => {
      if (axios.isAxiosError(error) && error.response) {
        alert(`Failed to create list: ${error.response.data.message}`);
      } else {
        alert('An unexpected error occurred while creating the list.');
      }
    },
  });

  const createTaskMutation = useMutation({
    mutationFn: (data: {
      title: string;
      description: string;
      taskListId: number;
      order: number;
      projectId: number;
    }) => api.post('/tasks', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['project', project.id] });
      setIsAddTaskModalOpen(false);
      setSelectedTaskListId(null);
    },
    onError: (error: unknown) => {
        console.error("Full error object:", error);
        if (axios.isAxiosError(error) && error.response) {
          console.error("Backend response data:", error.response.data);
          const message = error.response.data.message || "No error message from server.";
          alert(`Failed to create task: ${message}`);
        } else {
          alert('An unexpected error occurred. Check the console for details.');
        }
      },
  });
  
  const deleteTaskMutation = useMutation({
      mutationFn: (taskId: number) => api.delete(`/tasks/${taskId}`),
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ['project', project.id] });
      },
      onError: (error: unknown) => {
        if (axios.isAxiosError(error) && error.response) {
          alert(`Failed to delete task: ${error.response.data.message}`);
        } else {
          alert('An unexpected error occurred while deleting the task.');
        }
      },
    });

  const updateTaskContentMutation = useMutation({
    mutationFn: ({ taskId, data }: { taskId: number; data: { title: string; description: string } }) =>
      api.put(`/tasks/${taskId}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['project', project.id] });
      setIsEditModalOpen(false);
      setTaskToEdit(null);
    },
    onError: (error: unknown) => {
      if (axios.isAxiosError(error) && error.response) {
        alert(`Failed to update task: ${error.response.data.message}`);
      } else {
        alert('An unexpected error occurred while updating the task.');
      }
    },
  });

  const reorderTasksMutation = useMutation({
    mutationFn: (data: { taskListId: number; taskIds: number[] }) =>
      api.post('/tasks/reorder', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['project', project.id] });
    },
  });

  const reorderTaskListsMutation = useMutation({
    mutationFn: (data: { projectId: number; taskListIds: number[] }) =>
      api.post('/tasklists/reorder', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['project', project.id] });
    },
  });

  const updateTaskPositionMutation = useMutation({
    mutationFn: (data: { id: number; taskListId: number; order: number }) =>
      api.put(`/tasks/${data.id}`, { taskListId: data.taskListId, order: data.order }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['project', project.id] });
    },
  });
  
  // --- HANDLERS ---

  const handleOpenAddTaskModal = (taskListId: number) => {
    setSelectedTaskListId(taskListId);
    setIsAddTaskModalOpen(true);
  };

  const handleAddTask = (title: string, description: string) => {
    if (selectedTaskListId === null) return;
    const taskList = project.taskLists.find(
      (tl) => tl.id === selectedTaskListId
    );
    if (!taskList) return;

    createTaskMutation.mutate({
      title,
      description,
      taskListId: selectedTaskListId,
      projectId: project.id,
      order: taskList.tasks.length,
    });
  };
  
    const handleDeleteTask = (taskId: number) => {
      if (window.confirm('Are you sure you want to delete this task?')) {
        deleteTaskMutation.mutate(taskId);
      }
    };

  const handleOpenEditModal = (task: Task) => {
    setTaskToEdit(task);
    setIsEditModalOpen(true);
  };

  const handleUpdateTask = (taskId: number, data: { title: string, description: string }) => {
    updateTaskContentMutation.mutate({ taskId, data });
  };

  const handleDragEnd = (result: DropResult) => {
    const { destination, source, draggableId, type } = result;
    if (!destination) return;

    if (type === 'list') {
      const newTaskListOrder = Array.from(project.taskLists);
      const [movedList] = newTaskListOrder.splice(source.index, 1);
      newTaskListOrder.splice(destination.index, 0, movedList);
      reorderTaskListsMutation.mutate({
        projectId: project.id,
        taskListIds: newTaskListOrder.map((list) => list.id),
      });
      return;
    }

    if (destination.droppableId === source.droppableId) {
      const taskList = project.taskLists.find(
        (list) => String(list.id) === destination.droppableId
      );
      if (!taskList) return;
      const newTasks = Array.from(taskList.tasks);
      const [movedTask] = newTasks.splice(source.index, 1);
      newTasks.splice(destination.index, 0, movedTask);
      reorderTasksMutation.mutate({
        taskListId: taskList.id,
        taskIds: newTasks.map((task) => task.id),
      });
    } else {
      const sourceList = project.taskLists.find(
        (list) => String(list.id) === source.droppableId
      );
      const destList = project.taskLists.find(
        (list) => String(list.id) === destination.droppableId
      );
      if (!sourceList || !destList) return;
      const task = sourceList.tasks.find(
        (t) => String(t.id) === draggableId
      );
      if (!task) return;
      updateTaskPositionMutation.mutate({
        id: task.id,
        taskListId: destList.id,
        order: destination.index,
      });
    }
  };

  return (
    <>
      <AddTaskModal
        isOpen={isAddTaskModalOpen}
        onClose={() => setIsAddTaskModalOpen(false)}
        onAddTask={handleAddTask}
        isLoading={createTaskMutation.isPending}
      />
      <EditTaskModal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        onEditTask={handleUpdateTask}
        isLoading={updateTaskContentMutation.isPending}
        task={taskToEdit}
      />

      <div className="p-6">
      <div className="flex items-center justify-between mb-6">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">
            {project.name}
          </h1>
          {!isAddingTaskList ? (
            <button
              onClick={() => setIsAddingTaskList(true)}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Add List
            </button>
          ) : (
            <div className="flex space-x-2">
              <input
                type="text"
                value={newTaskListName}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                  setNewTaskListName(e.target.value)
                }
                placeholder="List name"
                className="px-4 py-2 border rounded-lg bg-white text-gray-900 dark:bg-gray-700 dark:text-white dark:border-gray-600"
              />
              <button
                onClick={() => createTaskListMutation.mutate(newTaskListName)}
                disabled={!newTaskListName || createTaskListMutation.isPending}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:bg-gray-400"
              >
                {createTaskListMutation.isPending ? 'Saving...' : 'Save'}
              </button>
              <button
                onClick={() => setIsAddingTaskList(false)}
                className="px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 dark:bg-gray-600 dark:text-gray-200 dark:hover:bg-gray-500"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
        {isClient && (
          <DragDropContext onDragEnd={handleDragEnd}>
            <Droppable
              droppableId="all-lists"
              direction="horizontal"
              type="list"
            >
              {(provided: DroppableProvided) => (
                <div
                  {...provided.droppableProps}
                  ref={provided.innerRef}
                  className="flex space-x-4 overflow-x-auto pb-4"
                >
                  {project.taskLists.map((taskList: TaskList, index: number) => (
                    <Draggable
                      key={taskList.id}
                      draggableId={String(taskList.id)}
                      index={index}
                    >
                      {(provided: DraggableProvided) => (
                        <div
                          ref={provided.innerRef}
                          {...provided.draggableProps}
                          {...provided.dragHandleProps}
                        >
                          <TaskListComponent
                            taskList={taskList}
                            onAddTask={handleOpenAddTaskModal}
                            onEditTask={handleOpenEditModal}
                            onDeleteTask={handleDeleteTask}
                          />
                        </div>
                      )}
                    </Draggable>
                  ))}
                  {provided.placeholder}
                </div>
              )}
            </Droppable>
          </DragDropContext>
        )}
      </div>
    </>
  );
}