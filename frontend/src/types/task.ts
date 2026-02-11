/**
 * Task type definitions
 */

export type TaskStatus = 'todo' | 'doing' | 'done';

export interface Task {
  id: number;
  title: string;
  description: string;
  status: TaskStatus;
  position: number;
  created_at: string;
  updated_at?: string;
}

export interface CreateTaskDTO {
  title: string;
  description: string;
  status: TaskStatus;
}

export interface UpdateTaskDTO {
  title?: string;
  description?: string;
  status?: TaskStatus;
}

export interface ReorderTaskItem {
  id: number;
  status: TaskStatus;
  position: number;
}

export interface ReorderTasksDTO {
  tasks: ReorderTaskItem[];
}
