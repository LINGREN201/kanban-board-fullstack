/**
 * Custom hook for managing tasks
 */

import { useState, useEffect, useCallback } from 'react';
import { taskApi } from '../services/api';
import type { Task, CreateTaskDTO, UpdateTaskDTO, ReorderTaskItem } from '../types/task';

export const useTasks = () => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Fetch all tasks
  const fetchTasks = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await taskApi.getTasks();
      setTasks(data);
    } catch (err) {
      setError('Failed to fetch tasks');
      console.error('Error fetching tasks:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  // Create a new task
  const createTask = useCallback(async (taskData: CreateTaskDTO) => {
    setError(null);
    try {
      const newTask = await taskApi.createTask(taskData);
      setTasks(prev => [...prev, newTask]);
      return newTask;
    } catch (err) {
      setError('Failed to create task');
      console.error('Error creating task:', err);
      throw err;
    }
  }, []);

  // Update a task
  const updateTask = useCallback(async (id: number, taskData: UpdateTaskDTO) => {
    setError(null);
    try {
      const updatedTask = await taskApi.updateTask(id, taskData);
      setTasks(prev => prev.map(task => task.id === id ? updatedTask : task));
      return updatedTask;
    } catch (err) {
      setError('Failed to update task');
      console.error('Error updating task:', err);
      throw err;
    }
  }, []);

  // Delete a task
  const deleteTask = useCallback(async (id: number) => {
    setError(null);
    try {
      await taskApi.deleteTask(id);
      setTasks(prev => prev.filter(task => task.id !== id));
    } catch (err) {
      setError('Failed to delete task');
      console.error('Error deleting task:', err);
      throw err;
    }
  }, []);

  // Reorder tasks (for drag and drop)
  const reorderTasks = useCallback(async (reorderItems: ReorderTaskItem[]) => {
    const previousTasks = [...tasks];
    
    // Optimistic update
    const updatedTasks = tasks.map(task => {
      const reorderItem = reorderItems.find(item => item.id === task.id);
      if (reorderItem) {
        return { ...task, status: reorderItem.status, position: reorderItem.position };
      }
      return task;
    });
    
    setTasks(updatedTasks);
    setError(null);

    try {
      await taskApi.reorderTasks({ tasks: reorderItems });
    } catch (err) {
      // Rollback on error
      setTasks(previousTasks);
      setError('Failed to reorder tasks');
      console.error('Error reordering tasks:', err);
      throw err;
    }
  }, [tasks]);

  // Initial fetch
  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  return {
    tasks,
    loading,
    error,
    fetchTasks,
    createTask,
    updateTask,
    deleteTask,
    reorderTasks,
  };
};
