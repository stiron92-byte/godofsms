from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import Optional
from pydantic import BaseModel, Field
from uuid import UUID

from app.database import get_db
from app.models import User, Inquiry, InquiryStatus
from app.dependencies import get_current_user

router = APIRouter(prefix="/support", tags=["고객지원"])


class InquiryCreate(BaseModel):
    title: str = Field(..., min_length=1, max_length=200)
    content: str = Field(..., min_length=1)


@router.post("/inquiries", status_code=201)
async def create_inquiry(
    payload: InquiryCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    new_item = Inquiry(
        user_id=current_user.id,
        title=payload.title.strip(),
        content=payload.content.strip(),
        status=InquiryStatus.OPEN
    )
    db.add(new_item)
    db.commit()
    db.refresh(new_item)
    return {"success": True, "data": {"id": new_item.id}}


