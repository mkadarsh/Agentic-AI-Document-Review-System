from datetime import datetime
from typing import Any, Dict, List, Optional
from pydantic import BaseModel


class DocumentCreate(BaseModel):
    title: str
    type: str
    input_notes: str


class DocumentOut(BaseModel):
    id: int
    user_id: int
    title: str
    type: str
    input_notes: str
    generated_output: Optional[str] = None
    score: Optional[float] = None
    revisions: int
    critic_feedback: Optional[List[str]] = None
    created_at: datetime

    class Config:
        from_attributes = True


class GenerateResponse(BaseModel):
    document: DocumentOut
    message: str
