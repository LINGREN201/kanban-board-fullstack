"""
CRUD operations for Task model
"""
from typing import List, Optional
from sqlalchemy.orm import Session
from sqlalchemy import and_
from ..models.task import Task
from ..schemas.task import TaskCreate, TaskUpdate, TaskReorderItem


def get_tasks(db: Session) -> List[Task]:
    """
    Get all tasks ordered by status and position
    """
    return db.query(Task).order_by(Task.status, Task.position).all()


def get_task(db: Session, task_id: int) -> Optional[Task]:
    """
    Get a single task by ID
    """
    return db.query(Task).filter(Task.id == task_id).first()


def create_task(db: Session, task: TaskCreate) -> Task:
    """
    Create a new task
    """
    # Get the max position in the target status column
    max_position = db.query(Task).filter(
        Task.status == task.status
    ).count()
    
    db_task = Task(
        title=task.title,
        description=task.description,
        status=task.status,
        position=max_position
    )
    
    db.add(db_task)
    db.commit()
    db.refresh(db_task)
    return db_task


def update_task(db: Session, task_id: int, task_update: TaskUpdate) -> Optional[Task]:
    """
    Update an existing task (partial update)
    """
    db_task = get_task(db, task_id)
    if not db_task:
        return None
    
    update_data = task_update.model_dump(exclude_unset=True)
    
    for field, value in update_data.items():
        setattr(db_task, field, value)
    
    db.commit()
    db.refresh(db_task)
    return db_task


def delete_task(db: Session, task_id: int) -> bool:
    """
    Delete a task by ID
    """
    db_task = get_task(db, task_id)
    if not db_task:
        return False
    
    # Reorder remaining tasks in the same column
    db.query(Task).filter(
        and_(
            Task.status == db_task.status,
            Task.position > db_task.position
        )
    ).update({Task.position: Task.position - 1})
    
    db.delete(db_task)
    db.commit()
    return True


def reorder_tasks(db: Session, reorder_items: List[TaskReorderItem]) -> bool:
    """
    Batch update task positions and statuses
    """
    try:
        for item in reorder_items:
            db_task = get_task(db, item.id)
            if db_task:
                db_task.status = item.status
                db_task.position = item.position
        
        db.commit()
        return True
    except Exception as e:
        db.rollback()
        raise e
