/**
 * Main Board component
 */

import React from 'react';
import { DndProvider } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';
import { Column } from './Column';
import { useTasks } from '../../hooks/useTasks';
import { Loading } from '../common/Loading';
import { STATUS_ORDER, COLUMN_CONFIG } from '../../utils/constants';
import type { Task, TaskStatus, ReorderTaskItem } from '../../types/task';

export const Board: React.FC = () => {
  const { tasks, loading, error, createTask, updateTask, deleteTask, reorderTasks } = useTasks();

  const getTasksByStatus = (status: TaskStatus): Task[] => {
    return tasks
      .filter((task) => task.status === status)
      .sort((a, b) => a.position - b.position);
  };

  const handleDrop = async (
    taskId: number,
    sourceStatus: TaskStatus,
    targetStatus: TaskStatus,
    targetPosition: number
  ) => {
    const task = tasks.find((t) => t.id === taskId);
    if (!task) return;

    const reorderItems: ReorderTaskItem[] = [];

    if (sourceStatus === targetStatus) {
      // 同列拖拽排序
      const columnTasks = getTasksByStatus(sourceStatus);
      const oldPosition = task.position;

      // 如果位置没有变化，不需要更新
      if (oldPosition === targetPosition) {
        return;
      }

      columnTasks.forEach((t) => {
        if (t.id === taskId) {
          // 被拖拽的任务，设置为新位置
          reorderItems.push({
            id: t.id,
            status: sourceStatus,
            position: targetPosition,
          });
        } else {
          // 其他任务，根据移动方向调整位置
          let newPosition = t.position;
          
          if (oldPosition < targetPosition) {
            // 向下移动：中间的任务向上移
            if (t.position > oldPosition && t.position <= targetPosition) {
              newPosition = t.position - 1;
            }
          } else {
            // 向上移动：中间的任务向下移
            if (t.position >= targetPosition && t.position < oldPosition) {
              newPosition = t.position + 1;
            }
          }

          reorderItems.push({
            id: t.id,
            status: sourceStatus,
            position: newPosition,
          });
        }
      });
    } else {
      // 跨列拖拽
      const sourceTasks = getTasksByStatus(sourceStatus);
      const targetTasks = getTasksByStatus(targetStatus);

      // 更新源列：移除被拖拽的任务后，重新排序
      sourceTasks.forEach((t) => {
        if (t.id !== taskId) {
          const newPosition = t.position > task.position ? t.position - 1 : t.position;
          reorderItems.push({
            id: t.id,
            status: sourceStatus,
            position: newPosition,
          });
        }
      });

      // 更新目标列：在指定位置插入任务，后面的任务位置+1
      targetTasks.forEach((t) => {
        const newPosition = t.position >= targetPosition ? t.position + 1 : t.position;
        reorderItems.push({
          id: t.id,
          status: targetStatus,
          position: newPosition,
        });
      });

      // 添加被拖拽的任务到目标列
      reorderItems.push({
        id: taskId,
        status: targetStatus,
        position: targetPosition,
      });
    }

    await reorderTasks(reorderItems);
  };

  const handleCreate = async (title: string, description: string, status: TaskStatus) => {
    await createTask({ title, description, status });
  };

  const handleEdit = async (task: Task) => {
    await updateTask(task.id, {
      title: task.title,
      description: task.description,
    });
  };

  const handleDelete = async (id: number) => {
    await deleteTask(id);
  };

  if (loading && tasks.length === 0) {
    return <Loading />;
  }

  return (
    <DndProvider backend={HTML5Backend}>
      <div className="min-h-screen py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          {/* Page Title */}
          <div className="mb-8 text-center animate-fade-in">
            <h2 className="text-3xl sm:text-4xl font-display font-bold text-white mb-2 drop-shadow-lg">
              Your Tasks
            </h2>
            <p className="text-white/80 text-sm sm:text-base">
              Drag and drop to organize your workflow
            </p>
          </div>

          {error && (
            <div className="bg-danger-50 border-l-4 border-danger-500 text-danger-700 px-6 py-4 rounded-xl mb-6 shadow-soft animate-slide-up flex items-start gap-3">
              <svg className="w-6 h-6 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <div>
                <h3 className="font-semibold mb-1">Error</h3>
                <p className="text-sm">{error}</p>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {STATUS_ORDER.map((status, index) => (
              <div
                key={status}
                className="animate-slide-up"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <Column
                  status={status}
                  title={COLUMN_CONFIG[status].title}
                  tasks={getTasksByStatus(status)}
                  onDrop={handleDrop}
                  onCreate={handleCreate}
                  onEdit={handleEdit}
                  onDelete={handleDelete}
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </DndProvider>
  );
};
