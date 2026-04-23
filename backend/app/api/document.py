from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List

from app.core.security import get_current_user
from app.models.database import get_db
from app.models.document import Document
from app.models.user import User
from app.schemas.document import DocumentCreate, DocumentOut, GenerateResponse
from app.agents.document_agent import generate_document

router = APIRouter(prefix="/api/document", tags=["document"])


@router.post("/generate", response_model=GenerateResponse)
async def generate(
    payload: DocumentCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Generate a professional document using the AI Writer + Critic workflow."""
    # Create DB record immediately (status: processing)
    doc = Document(
        user_id=current_user.id,
        title=payload.title,
        type=payload.type,
        input_notes=payload.input_notes,
    )
    db.add(doc)
    db.commit()
    db.refresh(doc)

    try:
        result = await generate_document(
            title=payload.title,
            doc_type=payload.type,
            input_notes=payload.input_notes,
        )
    except Exception as exc:
        db.delete(doc)
        db.commit()
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail=f"AI generation failed: {str(exc)}",
        )

    # Persist final result
    doc.generated_output = result["generated_output"]
    doc.score = result["score"]
    doc.revisions = result["revisions"]
    doc.critic_feedback = result["critic_feedback"]
    db.commit()
    db.refresh(doc)

    return GenerateResponse(
        document=DocumentOut.model_validate(doc),
        message="Document generated successfully",
    )


@router.get("/history", response_model=List[DocumentOut])
def get_history(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Return all documents for the current user, newest first."""
    docs = (
        db.query(Document)
        .filter(Document.user_id == current_user.id)
        .order_by(Document.created_at.desc())
        .all()
    )
    return [DocumentOut.model_validate(d) for d in docs]


@router.get("/{doc_id}", response_model=DocumentOut)
def get_document(
    doc_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Retrieve a specific document (must belong to current user)."""
    doc = (
        db.query(Document)
        .filter(Document.id == doc_id, Document.user_id == current_user.id)
        .first()
    )
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")
    return DocumentOut.model_validate(doc)


@router.delete("/{doc_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_document(
    doc_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Delete a document owned by the current user."""
    doc = (
        db.query(Document)
        .filter(Document.id == doc_id, Document.user_id == current_user.id)
        .first()
    )
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")
    db.delete(doc)
    db.commit()
