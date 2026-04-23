from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import func
from sqlalchemy.orm import Session
from pydantic import BaseModel

from app.core.security import get_current_user
from app.models.database import get_db
from app.models.document import Document
from app.models.user import User

router = APIRouter(prefix="/api/admin", tags=["admin"])


class AdminStats(BaseModel):
    total_users: int
    total_documents: int
    average_score: float


@router.get("/stats", response_model=AdminStats)
def get_stats(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Return platform-wide statistics (admin only)."""
    if not current_user.is_admin:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN, detail="Admin access required"
        )

    total_users = db.query(func.count(User.id)).scalar() or 0
    total_documents = db.query(func.count(Document.id)).scalar() or 0
    avg_score = db.query(func.avg(Document.score)).scalar() or 0.0

    return AdminStats(
        total_users=total_users,
        total_documents=total_documents,
        average_score=round(float(avg_score), 2),
    )
