/**
 * Column component for kanban board
 */

import React, { useState, useRef } from 'react';
import { useDrop } from 'react-dnd';
import { TaskCard } from './TaskCard';
import { CreateTaskForm } from './CreateTaskForm';
import { Button } from '../common/Button';
import type { Task, TaskStatus } from '../../types/task';

interface ColumnProps {
  status: TaskStatus;
  title: string;
  tasks: Task[];
  onDrop: (taskId: number, sourceStatus: TaskStatus, targetStatus: TaskStatus, targetPosition: number) => void;
  onCreate: (title: string, description: string, status: TaskStatus) => void;
  onEdit: (task: Task) => void;
  onDelete: (id: number) => void;
}

export const Column: React.FC<ColumnProps> = ({
  status,
  title,
  tasks,
  onDrop,
  onCreate,
  onEdit,
  onDelete,
}) => {
  const [isCreating, setIsCreating] = useState(false);
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);
  const columnRef = useRef<HTMLDivElement>(null);

  const [{ isOver }, drop] = useDrop(() => ({
    accept: 'TASK',
    drop: (item: { id: number; status: TaskStatus }, monitor) => {
      // 获取鼠标在列中的位置
      const clientOffset = monitor.getClientOffset();
      if (!clientOffset || !columnRef.current) {
        return;
      }

      // 计算应该插入的位置
      let targetPosition = tasks.length;
      
      const cardElements = columnRef.current.querySelectorAll('[data-task-card]');
      for (let i = 0; i < cardElements.length; i++) {
        const element = cardElements[i] as HTMLElement;
        const rect = element.getBoundingClientRect();
        const middleY = rect.top + rect.height / 2;
        
        if (clientOffset.y < middleY) {
          targetPosition = i;
          break;
        }
      }

      // 如果是同列拖拽且位置相同，则不处理
      const draggedTask = tasks.find(t => t.id === item.id);
      if (item.status === status && draggedTask && draggedTask.position === targetPosition) {
        return;
      }

      onDrop(item.id, item.status, status, targetPosition);
      setHoverIndex(null);
    },
    hover: (_item: { id: number; status: TaskStatus }, monitor) => {
      const clientOffset = monitor.getClientOffset();
      if (!clientOffset || !columnRef.current) {
        setHoverIndex(null);
        return;
      }

      // 计算悬停位置以显示视觉反馈
      let index = tasks.length;
      const cardElements = columnRef.current.querySelectorAll('[data-task-card]');
      
      for (let i = 0; i < cardElements.length; i++) {
        const element = cardElements[i] as HTMLElement;
        const rect = element.getBoundingClientRect();
        const middleY = rect.top + rect.height / 2;
        
        if (clientOffset.y < middleY) {
          index = i;
          break;
        }
      }

      setHoverIndex(index);
    },
    collect: (monitor) => ({
      isOver: monitor.isOver(),
    }),
  }), [tasks, status]);

  const handleCreate = (title: string, description: string) => {
    onCreate(title, description, status);
    setIsCreating(false);
  };

  const getColumnColor = () => {
    switch (status) {
      case 'todo':
        return 'from-gray-50 to-gray-100';
      case 'doing':
        return 'from-blue-50 to-primary-100';
      case 'done':
        return 'from-green-50 to-success-100';
      default:
        return 'from-gray-50 to-gray-100';
    }
  };

  const getHeaderColor = () => {
    switch (status) {
      case 'todo':
        return 'bg-gradient-to-r from-gray-400 to-gray-500 text-white';
      case 'doing':
        return 'bg-gradient-to-r from-primary-500 to-primary-600 text-white';
      case 'done':
        return 'bg-gradient-to-r from-success-500 to-success-600 text-white';
      default:
        return 'bg-gradient-to-r from-gray-400 to-gray-500 text-white';
    }
  };

  const getIconByStatus = () => {
    switch (status) {
      case 'todo':
        return (
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
          </svg>
        );
      case 'doing':
        return (
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
          </svg>
        );
      case 'done':
        return (
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        );
      default:
        return null;
    }
  };

  return (
    <div className="flex flex-col h-full animate-slide-up">
      <div
        ref={(node) => {
          drop(node);
          if (node) {
            (columnRef as React.MutableRefObject<HTMLDivElement | null>).current = node;
          }
        }}
        className={`flex-1 bg-gradient-to-br ${getColumnColor()} rounded-2xl p-4 flex flex-col min-h-[600px] shadow-soft transition-all duration-300 border border-white/50 ${
          isOver ? 'ring-4 ring-primary-300 ring-opacity-50 scale-[1.02]' : ''
        }`}
      >
        {/* Column Header */}
        <div className={`${getHeaderColor()} rounded-xl px-5 py-3 mb-4 flex items-center justify-between shadow-medium`}>
          <div className="flex items-center gap-3">
            {getIconByStatus()}
            <h2 className="font-display font-bold text-lg tracking-wide">{title}</h2>
          </div>
          <span className="bg-white/20 backdrop-blur-sm px-3 py-1 rounded-lg text-sm font-bold shadow-inner-soft">
            {tasks.length}
          </span>
        </div>

        {/* Create Task Button/Form */}
        {isCreating ? (
          <CreateTaskForm
            status={status}
            onSubmit={handleCreate}
            onCancel={() => setIsCreating(false)}
          />
        ) : (
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setIsCreating(true)}
            className="mb-4 w-full justify-center font-semibold hover:bg-white border-2 border-dashed border-gray-300 hover:border-primary-400 bg-white/80"
            icon={
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
            }
          >
            Add Task
          </Button>
        )}

        {/* Task Cards */}
        <div className="flex-1 overflow-y-auto space-y-2 scrollbar-thin">
          {/* Drop indicator at the top */}
          {isOver && hoverIndex === 0 && (
            <div className="h-1 bg-gradient-to-r from-primary-500 to-secondary-500 rounded-full mb-2 animate-pulse shadow-xl-colored"></div>
          )}
          
          {tasks.map((task, index) => (
            <React.Fragment key={task.id}>
              <TaskCard
                task={task}
                onEdit={onEdit}
                onDelete={onDelete}
              />
              {/* Drop indicator between cards */}
              {isOver && hoverIndex === index + 1 && (
                <div className="h-1 bg-gradient-to-r from-primary-500 to-secondary-500 rounded-full my-2 animate-pulse shadow-xl-colored"></div>
              )}
            </React.Fragment>
          ))}
          
          {tasks.length === 0 && !isCreating && (
            <div className="text-center text-gray-400 mt-12 py-12">
              <div className="w-20 h-20 mx-auto mb-4 bg-gray-100 rounded-2xl flex items-center justify-center">
                <svg className="w-10 h-10 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
                </svg>
              </div>
              <p className="text-lg font-medium">No tasks yet</p>
              <p className="text-sm mt-1">Click "Add Task" to get started</p>
              {isOver && (
                <div className="h-1 bg-gradient-to-r from-primary-500 to-secondary-500 rounded-full mt-6 mx-auto w-1/2 animate-pulse"></div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
