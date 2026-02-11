"""
FastAPI application entry point
"""
import time
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import text

from .config import settings
from .database import engine, Base
from .routers import tasks

# Create FastAPI app
app = FastAPI(
    title="Kanban Board API",
    description="REST API for Kanban task management system",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc"
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(tasks.router, prefix=settings.API_PREFIX, tags=["tasks"])


@app.on_event("startup")
async def startup_event():
    """
    Initialize database on startup
    """
    print("🚀 Starting Kanban Board API...")
    
    # Wait for MySQL to be ready
    max_retries = 30
    retry_interval = 1
    
    for attempt in range(max_retries):
        try:
            with engine.connect() as conn:
                conn.execute(text("SELECT 1"))
            print("✅ Database connection established")
            break
        except Exception as e:
            if attempt == max_retries - 1:
                print(f"❌ Failed to connect to database after {max_retries} attempts")
                raise
            print(f"⏳ Waiting for database... (attempt {attempt + 1}/{max_retries})")
            time.sleep(retry_interval)
    
    # Create tables
    try:
        Base.metadata.create_all(bind=engine)
        print("✅ Database tables created successfully")
    except Exception as e:
        print(f"❌ Failed to create tables: {e}")
        raise
    
    print("🎉 Application started successfully!")


@app.get("/")
async def root():
    """
    Root endpoint
    """
    return {
        "message": "Kanban Board API",
        "docs": "/docs",
        "health": "/api/health"
    }
