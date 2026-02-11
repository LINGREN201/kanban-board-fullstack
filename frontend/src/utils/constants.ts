/**
 * Constants and configuration
 */

import { TaskStatus } from '../types/task';

export const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

export const COLUMN_CONFIG: Record<TaskStatus, { title: string; color: string }> = {
  todo: {
    title: 'To Do',
    color: 'bg-gray-100',
  },
  doing: {
    title: 'Doing',
    color: 'bg-blue-50',
  },
  done: {
    title: 'Done',
    color: 'bg-green-50',
  },
};

export const STATUS_ORDER: TaskStatus[] = ['todo', 'doing', 'done'];
