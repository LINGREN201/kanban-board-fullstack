/**
 * Create Task Form component with enhanced styling
 */

import React, { useState } from 'react';
import { Button } from '../common/Button';
import type { TaskStatus } from '../../types/task';

interface CreateTaskFormProps {
  status: TaskStatus;
  onSubmit: (title: string, description: string) => void;
  onCancel: () => void;
}

export const CreateTaskForm: React.FC<CreateTaskFormProps> = ({
  onSubmit,
  onCancel,
}) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (title.trim()) {
      onSubmit(title, description);
      setTitle('');
      setDescription('');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="glass-effect rounded-2xl shadow-large p-5 mb-4 border border-primary-100 animate-scale-in">
      <div className="space-y-3">
        <div>
          <label htmlFor="task-title" className="block text-sm font-semibold text-gray-700 mb-2">
            Task Title *
          </label>
          <input
            id="task-title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Enter task title..."
            className="w-full px-4 py-2.5 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-4 focus:ring-primary-100 focus:border-primary-500 transition-all duration-200 text-gray-900 placeholder-gray-400"
            autoFocus
            required
          />
        </div>
        <div>
          <label htmlFor="task-description" className="block text-sm font-semibold text-gray-700 mb-2">
            Description
          </label>
          <textarea
            id="task-description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Add description (optional)..."
            className="w-full px-4 py-2.5 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-4 focus:ring-primary-100 focus:border-primary-500 transition-all duration-200 resize-none text-gray-900 placeholder-gray-400"
            rows={3}
          />
        </div>
      </div>
      <div className="flex gap-2 mt-4">
        <Button
          type="submit"
          variant="gradient"
          size="sm"
          className="flex-1"
          disabled={!title.trim()}
          icon={
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          }
        >
          Create Task
        </Button>
        <Button
          type="button"
          variant="secondary"
          size="sm"
          onClick={onCancel}
          icon={
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          }
        >
          Cancel
        </Button>
      </div>
    </form>
  );
};
