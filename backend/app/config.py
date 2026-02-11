"""
Application configuration
"""
from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    """Application settings"""
    
    # Database
    DATABASE_URL: str = "mysql+pymysql://kanban:kanban123@db:3306/kanban_db"
    
    # CORS
    CORS_ORIGINS: list = ["http://localhost:3000", "http://localhost:5173"]
    
    # API
    API_PREFIX: str = "/api"
    
    class Config:
        case_sensitive = True


settings = Settings()
