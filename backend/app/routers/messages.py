from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import or_, and_
from typing import List
from uuid import UUID
from app.database import get_db
from app.models.message import Message
from app.models.user import User
from app.schemas.message import MessageCreate, MessageOut
from app.utils.auth import get_current_user

router = APIRouter()

@router.get("/", response_model=List[MessageOut])
def get_my_messages(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    return db.query(Message).filter(
        or_(Message.sender_id == current_user.id,
            Message.receiver_id == current_user.id)
    ).order_by(Message.created_at.desc()).all()

@router.post("/", response_model=MessageOut)
def send_message(
    data: MessageCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    msg = Message(
        sender_id=current_user.id,
        receiver_id=data.receiver_id,
        listing_id=data.listing_id,
        content=data.content,
    )
    db.add(msg)
    db.commit()
    db.refresh(msg)
    return msg

@router.patch("/{message_id}/read")
def mark_read(
    message_id: UUID,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    msg = db.query(Message).filter(
        Message.id == message_id,
        Message.receiver_id == current_user.id
    ).first()
    if msg:
        msg.is_read = True
        db.commit()
    return {"detail": "Marked as read"}