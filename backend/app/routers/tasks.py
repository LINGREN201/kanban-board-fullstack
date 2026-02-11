"""
Task API routes
"""
from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from ..database import get_db
from ..schemas.task import (
    TaskCreate, 
    TaskUpdate, 
    TaskResponse, 
    TaskReorderRequest,
    HealthResponse
)
from ..crud import task as crud

router = APIRouter()


@router.get("/health", response_model=HealthResponse)
async def health_check(db: Session = Depends(get_db)):
    """
    Health check endpoint to verify API and database connectivity
    """
    from sqlalchemy import text
    try:
        # Test database connection
        db.execute(text("SELECT 1"))
        return {"status": "ok", "database": "connected"}
    except Exception as e:
        return {"status": "error", "database": f"disconnected: {str(e)}"}


@router.get("/tasks", response_model=List[TaskResponse])
def get_all_tasks(db: Session = Depends(get_db)):
    """
    Retrieve all tasks ordered by status and position
    """
    tasks = crud.get_tasks(db)
    return tasks


@router.post("/tasks", response_model=TaskResponse, status_code=status.HTTP_201_CREATED)
def create_task(task: TaskCreate, db: Session = Depends(get_db)):
    """
    Create a new task
    """
    return crud.create_task(db, task)


@router.patch("/tasks/{task_id}", response_model=TaskResponse)
def update_task(task_id: int, task_update: TaskUpdate, db: Session = Depends(get_db)):
    """
    Update an existing task (partial update allowed)
    """
    db_task = crud.update_task(db, task_id, task_update)
    if not db_task:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Task with id {task_id} not found"
        )
    return db_task


@router.delete("/tasks/{task_id}", status_code=status.HTTP_200_OK)
def delete_task(task_id: int, db: Session = Depends(get_db)):
    """
    Delete a task by ID
    """
    success = crud.delete_task(db, task_id)
    if not success:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Task with id {task_id} not found"
        )
    return {"message": "Task deleted successfully"}


@router.post("/tasks/reorder", status_code=status.HTTP_200_OK)
def reorder_tasks(reorder_request: TaskReorderRequest, db: Session = Depends(get_db)):
    """
    Batch update task positions and statuses (for drag and drop)
    """
    try:
        crud.reorder_tasks(db, reorder_request.tasks)
        return {"message": "Tasks reordered successfully"}
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to reorder tasks: {str(e)}"
        )
