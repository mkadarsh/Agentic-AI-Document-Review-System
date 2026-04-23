from datetime import datetime
from sqlalchemy import Column, Integer, String, Float, Text, DateTime, ForeignKey, JSON
from app.models.database import Base


class Document(Base):
    __tablename__ = "documents"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    title = Column(String, nullable=False)
    type = Column(String, nullable=False)
    input_notes = Column(Text, nullable=False)
    generated_output = Column(Text, nullable=True)
    score = Column(Float, nullable=True)
    revisions = Column(Integer, default=0)
    critic_feedback = Column(JSON, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
