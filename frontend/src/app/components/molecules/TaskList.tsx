'use client';

import { Droppable } from '@hello-pangea/dnd';
import { TaskCard } from './TaskCard';
import { Task, TaskList as ITaskList } from '@/app/types';

interface TaskListProps {
  taskList: ITaskList;
  onAddTask: (taskListId: number) => void;
  onEditTask: (task: Task) => void;
  onDeleteTask: (taskId: number) => void;
}

export function TaskList({
  taskList,
  onAddTask,
  onEditTask,
  onDeleteTask,
}: TaskListProps) {
  return (
    <div className="flex flex-col bg-gray-200 dark:bg-gray-700 rounded-lg p-4 w-[340px] border border-gray-300 dark:border-gray-600 shadow-sm">
      <div className="flex justify-between items-center mb-4 pb-3 border-b border-gray-300 dark:border-gray-600">
        <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100">{taskList.name}</h2>
        <button
          onClick={() => onAddTask(taskList.id)}
          className="px-3 py-1.5 bg-blue-600 text-white text-sm font-medium rounded-md hover:bg-blue-700 transition-colors flex items-center gap-1"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" />
          </svg>
          Add Task
        </button>
      </div>
      <Droppable droppableId={String(taskList.id)} type="task" isDropDisabled={false}>
        {(provided, snapshot) => (
          <div
            ref={provided.innerRef}
            {...provided.droppableProps}
            className={`flex-1 min-h-[200px] rounded-md transition-colors ${snapshot.isDraggingOver ? 'bg-blue-100 dark:bg-blue-900' : 'bg-transparent'}`}
          >
            {taskList.tasks.map((task, index) => (
              <TaskCard
                key={task.id}
                task={task}
                index={index}
                onEdit={onEditTask}
                onDelete={onDeleteTask}
              />
            ))}
            {provided.placeholder}
          </div>
        )}
      </Droppable>
    </div>
  );
}