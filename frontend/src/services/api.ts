/**
 * API service for backend communication
 */

import axios from 'axios';
import { API_BASE_URL } from '../utils/constants';
import type { Task, CreateTaskDTO, UpdateTaskDTO, ReorderTasksDTO } from '../types/task';

const api = axios.create({
  baseURL: `${API_BASE_URL}/api`,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const taskApi = {
  // Get all tasks
  getTasks: async (): Promise<Task[]> => {
    const response = await api.get<Task[]>('/tasks');
    return response.data;
  },

  // Create a new task
  createTask: async (task: CreateTaskDTO): Promise<Task> => {
    const response = await api.post<Task>('/tasks', task);
    return response.data;
  },

  // Update a task
  updateTask: async (id: number, task: UpdateTaskDTO): Promise<Task> => {
    const response = await api.patch<Task>(`/tasks/${id}`, task);
    return response.data;
  },

  // Delete a task
  deleteTask: async (id: number): Promise<void> => {
    await api.delete(`/tasks/${id}`);
  },

  // Reorder tasks (batch update)
  reorderTasks: async (data: ReorderTasksDTO): Promise<void> => {
    await api.post('/tasks/reorder', data);
  },

  // Health check
  healthCheck: async (): Promise<{ status: string; database: string }> => {
    const response = await api.get('/health');
    return response.data;
  },
};

export default api;
