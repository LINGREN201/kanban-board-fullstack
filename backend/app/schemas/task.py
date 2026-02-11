"""
Task Pydantic schemas for request/response validation
"""
from datetime import datetime
from typing import Optional, Literal
from pydantic import BaseModel, Field


class TaskBase(BaseModel):
    """Base task schema with common fields"""
    title: str = Field(..., min_length=1, max_length=200, description="Task title")
    description: Optional[str] = Field(None, description="Task description")
    status: Literal['todo', 'doing', 'done'] = Field(default='todo', description="Task status")


class TaskCreate(TaskBase):
    """Schema for creating a new task"""
    pass


class TaskUpdate(BaseModel):
    """Schema for updating an existing task (partial updates allowed)"""
    title: Optional[str] = Field(None, min_length=1, max_length=200)
    description: Optional[str] = None
    status: Optional[Literal['todo', 'doing', 'done']] = None


class TaskResponse(TaskBase):
    """Schema for task response"""
    id: int
    position: int
    created_at: datetime
    updated_at: Optional[datetime] = None
    
    class Config:
        from_attributes = True


class TaskReorderItem(BaseModel):
    """Schema for single task reorder item"""
    id: int = Field(..., description="Task ID")
    status: Literal['todo', 'doing', 'done'] = Field(..., description="New status")
    position: int = Field(..., ge=0, description="New position in column")


class TaskReorderRequest(BaseModel):
    """Schema for batch reorder request"""
    tasks: list[TaskReorderItem] = Field(..., description="List of tasks to reorder")


class HealthResponse(BaseModel):
    """Schema for health check response"""
    status: str
    database: str
