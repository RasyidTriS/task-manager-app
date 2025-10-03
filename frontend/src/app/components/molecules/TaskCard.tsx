'use client';

import { Draggable } from '@hello-pangea/dnd';
import { Task } from '@/app/types';

interface TaskCardProps {
  task: Task;
  index: number;
  onEdit: (task: Task) => void;
  onDelete: (taskId: number) => void;
}

export function TaskCard({ task, index, onEdit, onDelete }: TaskCardProps) {
  return (
    <Draggable draggableId={String(task.id)} index={index}>
      {(provided) => (
        <div
          ref={provided.innerRef}
          {...provided.draggableProps}
          {...provided.dragHandleProps}
          className="rounded-lg bg-white p-4 shadow-md hover:shadow-lg mb-3 border border-gray-200"
        >
          <div className="flex justify-between items-start">
            <h3 className="text-lg font-semibold text-gray-900">{task.title}</h3>
            <div className="flex space-x-2">
              <button
                onClick={() => onEdit(task)}
                className="text-blue-600 hover:text-blue-800 px-2 py-1 text-sm font-medium"
              >
                Edit
              </button>
              <button
                onClick={() => onDelete(task.id)}
                className="text-red-600 hover:text-red-800 px-2 py-1 text-sm font-medium"
              >
                Delete
              </button>
            </div>
          </div>
          {task.description && (
            <p className="text-gray-900 mt-2 text-sm">{task.description}</p>
          )}
          {task.assignee && (
            <div className="mt-3 flex items-center bg-gray-50 px-3 py-1.5 rounded-md">
              <span className="text-sm text-gray-600">Assigned to:</span>
              <span className="ml-2 text-sm font-medium text-gray-900">
                {task.assignee.username}
              </span>
            </div>
          )}
        </div>
      )}
    </Draggable>
  );
}