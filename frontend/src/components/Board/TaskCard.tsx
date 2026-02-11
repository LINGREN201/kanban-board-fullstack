/**
 * Task Card component
 */

import React, { useState } from 'react';
import { useDrag } from 'react-dnd';
import { Modal } from '../common/Modal';
import { Button } from '../common/Button';
import type { Task } from '../../types/task';

interface TaskCardProps {
  task: Task;
  onEdit: (task: Task) => void;
  onDelete: (id: number) => void;
}

export const TaskCard: React.FC<TaskCardProps> = ({ task, onEdit, onDelete }) => {
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [editTitle, setEditTitle] = useState(task.title);
  const [editDescription, setEditDescription] = useState(task.description);

  const [{ isDragging }, drag] = useDrag(() => ({
    type: 'TASK',
    item: { id: task.id, status: task.status },
    collect: (monitor) => ({
      isDragging: monitor.isDragging(),
    }),
  }));

  const handleEdit = () => {
    onEdit({
      ...task,
      title: editTitle,
      description: editDescription,
    });
    setIsEditModalOpen(false);
  };

  const handleDelete = () => {
    onDelete(task.id);
    setIsDeleteModalOpen(false);
  };

  const handleDoubleClick = () => {
    setIsEditModalOpen(true);
  };

  return (
    <>
      <div
        ref={drag}
        data-task-card
        onDoubleClick={handleDoubleClick}
        className={`group relative bg-white rounded-2xl shadow-soft p-5 mb-3 cursor-move hover:shadow-large transition-all duration-300 border border-gray-100 hover:border-primary-200 animate-scale-in ${
          isDragging ? 'opacity-40 scale-95 rotate-2' : 'opacity-100 scale-100'
        }`}
      >
        {/* Gradient accent bar */}
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-primary-500 to-secondary-500 rounded-t-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
        
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="flex items-start gap-3 flex-1 min-w-0">
            {/* Drag handle icon */}
            <div className="flex-shrink-0 mt-1 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
              <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8h16M4 16h16" />
              </svg>
            </div>
            
            <h3 className="font-semibold text-gray-900 flex-1 text-base leading-snug break-words">
              {task.title}
            </h3>
          </div>
          
          <div className="flex gap-1 flex-shrink-0">
            <button
              onClick={() => setIsEditModalOpen(true)}
              className="w-8 h-8 flex items-center justify-center rounded-lg text-primary-600 hover:text-primary-700 hover:bg-primary-50 transition-all duration-200 transform hover:scale-110"
              title="Edit task"
            >
              <svg
                className="w-4 h-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                />
              </svg>
            </button>
            <button
              onClick={() => setIsDeleteModalOpen(true)}
              className="w-8 h-8 flex items-center justify-center rounded-lg text-danger-600 hover:text-danger-700 hover:bg-danger-50 transition-all duration-200 transform hover:scale-110"
              title="Delete task"
            >
              <svg
                className="w-4 h-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                />
              </svg>
            </button>
          </div>
        </div>
        
        {task.description && (
          <p className="text-sm text-gray-600 leading-relaxed whitespace-pre-wrap pl-7">
            {task.description}
          </p>
        )}
        
        {/* Bottom metadata */}
        <div className="flex items-center justify-between mt-4 pt-3 border-t border-gray-100">
          <div className="flex items-center gap-2 text-xs text-gray-500">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span>{new Date(task.created_at).toLocaleDateString()}</span>
          </div>
          <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-300">
            <span className="text-xs font-medium text-primary-600 bg-primary-50 px-2 py-1 rounded-lg">
              Double click to edit
            </span>
          </div>
        </div>
      </div>

      {/* Edit Modal */}
      <Modal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        title="Edit Task"
      >
        <div className="space-y-5">
          <div>
            <label htmlFor="edit-title" className="block text-sm font-semibold text-gray-700 mb-2">
              Task Title
            </label>
            <input
              id="edit-title"
              type="text"
              value={editTitle}
              onChange={(e) => setEditTitle(e.target.value)}
              className="w-full px-4 py-2.5 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-4 focus:ring-primary-100 focus:border-primary-500 transition-all duration-200"
              placeholder="Enter task title..."
            />
          </div>
          <div>
            <label htmlFor="edit-description" className="block text-sm font-semibold text-gray-700 mb-2">
              Description
            </label>
            <textarea
              id="edit-description"
              value={editDescription}
              onChange={(e) => setEditDescription(e.target.value)}
              className="w-full px-4 py-2.5 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-4 focus:ring-primary-100 focus:border-primary-500 transition-all duration-200 resize-none"
              rows={4}
              placeholder="Add description..."
            />
          </div>
          <div className="flex gap-3 justify-end pt-2">
            <Button variant="secondary" onClick={() => setIsEditModalOpen(false)} size="md">
              Cancel
            </Button>
            <Button 
              variant="gradient" 
              onClick={handleEdit} 
              size="md"
              icon={
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              }
            >
              Save Changes
            </Button>
          </div>
        </div>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        title="Delete Task"
      >
        <div className="space-y-5">
          <div className="flex items-start gap-4">
            <div className="flex-shrink-0 w-12 h-12 bg-danger-100 rounded-xl flex items-center justify-center">
              <svg className="w-6 h-6 text-danger-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>
            <div className="flex-1">
              <h4 className="font-semibold text-gray-900 mb-2">Are you sure?</h4>
              <p className="text-gray-600 leading-relaxed">
                You are about to delete <strong>"{task.title}"</strong>. This action cannot be undone.
              </p>
            </div>
          </div>
          <div className="flex gap-3 justify-end pt-2">
            <Button variant="secondary" onClick={() => setIsDeleteModalOpen(false)} size="md">
              Cancel
            </Button>
            <Button 
              variant="danger" 
              onClick={handleDelete} 
              size="md"
              icon={
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              }
            >
              Delete Task
            </Button>
          </div>
        </div>
      </Modal>
    </>
  );
};
